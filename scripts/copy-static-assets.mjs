import { cpSync, mkdirSync } from "node:fs"

mkdirSync("dist", { recursive: true })
cpSync("src/manifest.json", "dist/manifest.json")
cpSync("src/popup.html", "dist/popup.html")
cpSync("src/popup.css", "dist/popup.css")
cpSync("icons", "dist/icons", { recursive: true })
