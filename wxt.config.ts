import { defineConfig } from "wxt";

// See https://wxt.dev/api/config.html
export default defineConfig({
    srcDir: "src",
    modules: ["@wxt-dev/module-svelte"],
    manifest: {
        name: "Site Blocker",
        description: "Block distracting websites with password protection",
        permissions: ["storage"],
        host_permissions: ["<all_urls>"],
        browser_specific_settings: {
            gecko: {
                id: "dopamine-control@example.com",
                data_collection_permissions: {
                    required: ["none"],
                },
            },
        },
    },
});
