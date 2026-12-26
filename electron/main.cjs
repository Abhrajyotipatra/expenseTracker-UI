const { app, BrowserWindow } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    autoHideMenuBar: true, // hide the File/Edit menu bar
    backgroundColor: "#0B1020",
    title: "ExpenseTracker",
    icon: path.join(__dirname, "..", "build", "icon.png"),
  });

  // the React build (made with: npm run electron:build)
  win.loadFile(path.join(__dirname, "..", "dist", "index.html"));
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  app.quit();
});
