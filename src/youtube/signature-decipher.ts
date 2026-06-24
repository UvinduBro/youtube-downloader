import { extractBalancedBlock } from "../lib/balanced-block.js"
import type { VideoFormat } from "./types.js"

type SignatureOperation = { type: "reverse" } | { type: "splice"; count: number } | { type: "swap"; index: number }

type OperationType = "reverse" | "splice" | "swap"

const DECIPHER_FUNCTION_PATTERN = /[a-zA-Z0-9$]+\s*=\s*function\(\s*a\s*\)\s*\{\s*a\s*=\s*a\.split\(\s*""\s*\)/
const HELPER_OBJECT_NAME_PATTERN = /([a-zA-Z0-9$]+)\./
const HELPER_METHOD_PATTERN = /([a-zA-Z0-9$]+):function\(([^)]*)\)\{/g
const OPERATION_CALL_PATTERN = /[a-zA-Z0-9$]+\.([a-zA-Z0-9$]+)\(a(?:,(\d+))?\)/g
const SWAP_BODY_PATTERN = /\[0\]\s*=\s*a\[/
const ESCAPE_REGEXP_PATTERN = /[.*+?^${}()|[\]\\]/g

export async function resolveFormatUrl(format: VideoFormat, playerJsUrl: string): Promise<string> {
  if (format.url) return format.url

  if (!format.signatureCipher) {
    throw new Error("This video's stream URL is missing - YouTube may have changed its response format")
  }

  const { baseUrl, signatureParamName, cipheredSignature } = parseSignatureCipher(format.signatureCipher)
  const playerJs = await fetchPlayerJs(playerJsUrl)
  const operations = extractDecipherOperations(playerJs)
  const signature = applyOperations(cipheredSignature, operations)

  const resolvedUrl = new URL(baseUrl)
  resolvedUrl.searchParams.set(signatureParamName, signature)
  return resolvedUrl.toString()
}

async function fetchPlayerJs(url: string): Promise<string> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Couldn't load YouTube's player script (HTTP ${response.status})`)

  return response.text()
}

function parseSignatureCipher(signatureCipher: string): { baseUrl: string; signatureParamName: string; cipheredSignature: string } {
  const params = new URLSearchParams(signatureCipher)
  const baseUrl = params.get("url")
  const cipheredSignature = params.get("s")
  const signatureParamName = params.get("sp") ?? "signature"

  if (!baseUrl || !cipheredSignature) {
    throw new Error("Couldn't parse this video's signature-protected stream URL")
  }

  return { baseUrl, signatureParamName, cipheredSignature }
}

function extractDecipherOperations(playerJs: string): SignatureOperation[] {
  const decipherFunctionIndex = playerJs.match(DECIPHER_FUNCTION_PATTERN)?.index
  if (decipherFunctionIndex === undefined) {
    throw new Error("Couldn't locate YouTube's signature decipher function - the player script may have changed")
  }

  const functionBody = extractBalancedBlock(playerJs, playerJs.indexOf("{", decipherFunctionIndex), "{", "}")
  const helperObjectName = functionBody.match(HELPER_OBJECT_NAME_PATTERN)?.[1]
  if (!helperObjectName) {
    throw new Error("Couldn't locate YouTube's signature helper object - the player script may have changed")
  }

  const helperDefinitionPattern = new RegExp(`(?:var|let|const)\\s+${escapeRegExp(helperObjectName)}\\s*=\\s*\\{`)
  const helperDefinitionIndex = playerJs.match(helperDefinitionPattern)?.index
  if (helperDefinitionIndex === undefined) {
    throw new Error("Couldn't locate YouTube's signature helper definition - the player script may have changed")
  }

  const helperBody = extractBalancedBlock(playerJs, playerJs.indexOf("{", helperDefinitionIndex), "{", "}")
  const operationTypeByMethodName = mapHelperMethodsToOperationTypes(helperBody)

  return parseOperationCalls(functionBody, operationTypeByMethodName)
}

function mapHelperMethodsToOperationTypes(helperBody: string): Map<string, OperationType> {
  const operationTypeByMethodName = new Map<string, OperationType>()

  for (const match of helperBody.matchAll(HELPER_METHOD_PATTERN)) {
    const methodName = match[1]
    const fullMatch = match[0]
    const matchIndex = match.index
    if (!methodName || !fullMatch || matchIndex === undefined) continue

    const openBraceIndex = matchIndex + fullMatch.length - 1
    const methodBody = extractBalancedBlock(helperBody, openBraceIndex, "{", "}")
    const operationType = classifyOperation(methodBody)
    if (operationType) operationTypeByMethodName.set(methodName, operationType)
  }

  return operationTypeByMethodName
}

function classifyOperation(methodBody: string): OperationType | undefined {
  if (methodBody.includes(".reverse()")) return "reverse"
  if (methodBody.includes(".splice(")) return "splice"
  if (SWAP_BODY_PATTERN.test(methodBody)) return "swap"
  return undefined
}

function parseOperationCalls(functionBody: string, operationTypeByMethodName: Map<string, OperationType>): SignatureOperation[] {
  const operations: SignatureOperation[] = []

  for (const match of functionBody.matchAll(OPERATION_CALL_PATTERN)) {
    const methodName = match[1]
    if (!methodName) continue

    const operationType = operationTypeByMethodName.get(methodName)
    if (!operationType) continue

    if (operationType === "reverse") {
      operations.push({ type: "reverse" })
      continue
    }

    const count = match[2] ? Number(match[2]) : 0
    operations.push(operationType === "splice" ? { type: "splice", count } : { type: "swap", index: count })
  }

  if (operations.length === 0) {
    throw new Error("Couldn't parse YouTube's signature decipher steps - the player script may have changed")
  }

  return operations
}

function applyOperations(signature: string, operations: SignatureOperation[]): string {
  const chars = signature.split("")

  for (const operation of operations) {
    if (operation.type === "reverse") {
      chars.reverse()
      continue
    }

    if (operation.type === "splice") {
      chars.splice(0, operation.count)
      continue
    }

    const swapIndex = operation.index % chars.length
    const first = chars[0]
    const swapped = chars[swapIndex]
    if (first === undefined || swapped === undefined) continue

    chars[0] = swapped
    chars[swapIndex] = first
  }

  return chars.join("")
}

function escapeRegExp(value: string): string {
  return value.replace(ESCAPE_REGEXP_PATTERN, "\\$&")
}
