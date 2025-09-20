// electron-main.js - النسخة المعدلة
const { app, BrowserWindow } = require("electron");
const path = require("path");

const isDev = !app.isPackaged;

function createWindow() {
    const win = new BrowserWindow({
        width: 1024,
        height: 768,
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            webSecurity: false // مهم للصور والموارد المحلية
        },
    });

    if (isDev) {
        console.log("DEV: loading http://localhost:5173");
        win.loadURL("http://localhost:5173").catch(err =>
            console.error("DEV loadURL error:", err)
        );
        win.webContents.openDevTools(); // هذا يفتح فقط في التطوير
    } else {
        // المسارات الصحيحة بعد التحزيم
        const tryPaths = [
            path.join(process.resourcesPath, "app.asar.unpacked", "dist", "index.html"),
            path.join(__dirname, "dist", "index.html"),
            path.join(process.resourcesPath, "dist", "index.html")
        ];

        let loaded = false;

        (async () => {
            for (const p of tryPaths) {
                console.log("Trying to load:", p);
                try {
                    await win.loadFile(p);
                    console.log("Loaded successfully from:", p);
                    loaded = true;
                    break;
                } catch (err) {
                    console.error(
                        "Failed to load from:",
                        p,
                        err && err.message ? err.message : err
                    );
                }
            }

            if (!loaded) {
                console.log("Trying fallback: loading from asar packed location");
                try {
                    // محاولة أخيرة من داخل الasar
                    win.loadURL(`file://${path.join(process.resourcesPath, 'app.asar', 'dist', 'index.html')}`);
                    loaded = true;
                } catch (finalErr) {
                    console.error("Final load attempt failed:", finalErr);

                    const errHtml = `
                        <html>
                          <body style="font-family:Arial;margin:40px">
                            <h2>App failed to load</h2>
                            <p>Checked paths:</p>
                            <pre>${tryPaths.join('\n')}</pre>
                            <p>Error: ${finalErr.message}</p>
                          </body>
                        </html>`;
                    win.loadURL("data:text/html," + encodeURIComponent(errHtml));
                }
            }

            // احذف أو علّق هذا السطر - لا تفتح أدوات المطور في Production
            // win.webContents.openDevTools();
        })();
    }
}

app.whenReady().then(() => {
    createWindow();

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});