import { storage } from "#imports";

export default defineContentScript({
    matches: ["<all_urls>"],
    runAt: "document_start",
    async main() {
        try {
        } catch (error) {}
        let storageObj = (await storage.getItem("local:blockedSites")) || {
            blockedSites: [],
        };
        if (typeof storageObj === "string") {
            storageObj = JSON.parse(storageObj);
        }
        const currentUrl = window.location.href;
        console.log("the blocked siter", storageObj);
        if (storageObj.length > 0) {
            for (const site of storageObj) {
                console.log("YAY !", currentUrl, site);
                if (currentUrl.includes(site.url)) {
                    console.log("YAY !", currentUrl, site.url);

                    window.stop();

                    document.documentElement.innerHTML = `
          <head>
            <title>Site Blocked</title>
            <style>
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body {
                min-height: 100vh;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                font-family: system-ui, -apple-system, sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                text-align: center;
                padding: 20px;
              }
              .emoji { font-size: 80px; margin-bottom: 20px; }
              h1 { font-size: 2.5rem; margin-bottom: 12px; }
              p { font-size: 1.2rem; opacity: 0.9; max-width: 400px; line-height: 1.6; }
              .encouragement { margin-top: 24px; font-size: 1rem; opacity: 0.8; }
            </style>
          </head>
          <body>
            <div class="emoji">🌟</div>
            <h1>You've got this!</h1>
            <p>This site is blocked to help you stay focused. Your future self will thank you!</p>
            <p class="encouragement">Take a deep breath and get back to what matters. 💪</p>
          </body>
        `;
                    return;
                }
            }
        }
    },
});
