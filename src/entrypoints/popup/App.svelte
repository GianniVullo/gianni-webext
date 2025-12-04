<script>
    import { object, pipe, string, safeParse, minLength } from "valibot";
    import { storage } from "#imports";

    let url = $state("");
    let password = $state("");
    let error = $state("");

    let browsing = $state(false);
    let blockedSites = $state([]);
    let activeIndex = $state(null);
    let verifyPassword = $state("");
    let verifyError = $state("");
    let editingUrl = $state("");

    const schema = object({
        url: pipe(string()),
        password: pipe(
            string(),
            minLength(4, "Password must be at least 4 characters")
        ),
    });

    async function handleSave() {
        error = "";

        const result = safeParse(schema, { url, password });

        if (!result.success) {
            error = result.issues[0].message;
            return;
        }

        blockedSites.push({
            url: result.output.url,
            password: result.output.password,
        });
        await storage.setItem(
            "local:blockedSites",
            JSON.stringify(blockedSites)
        );

        url = "";
        password = "";
    }

    function toggleBrowse() {
        browsing = !browsing;
        resetVerify();
    }

    function selectItem(index) {
        if (activeIndex === index) {
            resetVerify();
        } else {
            activeIndex = index;
            editingUrl = blockedSites[index].url;
            verifyPassword = "";
            verifyError = "";
        }
    }

    function resetVerify() {
        activeIndex = null;
        verifyPassword = "";
        verifyError = "";
        editingUrl = "";
    }

    function checkPassword(index) {
        return verifyPassword === blockedSites[index].password;
    }

    async function handleDelete(index) {
        if (!checkPassword(index)) {
            verifyError = "Wrong password";
            return;
        }
        blockedSites.splice(index, 1);
        await storage.setItem(
            "local:blockedSites",
            JSON.stringify(blockedSites)
        );
        resetVerify();
    }

    async function handleUpdate(index) {
        if (!checkPassword(index)) {
            verifyError = "Wrong password";
            return;
        }

        const urlSchema = pipe(string(), url("Please enter a valid URL"));
        const result = safeParse(urlSchema, editingUrl);

        if (!result.success) {
            verifyError = result.issues[0].message;
            return;
        }

        blockedSites[index].url = editingUrl;
        await storage.setItem(
            "local:blockedSites",
            JSON.stringify(blockedSites)
        );
        resetVerify();
    }
</script>

<div class="container">
    <button class="toggle" onclick={toggleBrowse}>
        {browsing ? "← Back to form" : "Browse blocked sites"}
    </button>

    {#if browsing}
        <h2>Blocked Sites</h2>

        {#await new Promise(async (resolve) => {
            try {
                let sites = JSON.parse(await storage.getItem("local:blockedSites"));
                blockedSites = sites;
                console.log("The blocked sites", blockedSites);

                resolve(sites);
            } catch (err) {
                reject(err);
            }
        }) then sites}
            {#if blockedSites.length === 0}
                <p class="empty">No blocked sites yet.</p>
            {:else}
                <ul>
                    {#each blockedSites as site, index}
                        <li>
                            <button
                                class="site-btn"
                                onclick={() => selectItem(index)}
                            >
                                {site.url}
                            </button>

                            {#if activeIndex === index}
                                <div class="actions">
                                    <input
                                        type="text"
                                        bind:value={editingUrl}
                                        placeholder="New URL"
                                    />
                                    <input
                                        type="password"
                                        bind:value={verifyPassword}
                                        placeholder="Enter password"
                                    />
                                    {#if verifyError}
                                        <p class="error">{verifyError}</p>
                                    {/if}
                                    <div class="btns">
                                        <button
                                            class="update"
                                            onclick={async () =>
                                                await handleUpdate(index)}
                                            >Update</button
                                        >
                                        <button
                                            class="delete"
                                            onclick={async () =>
                                                await handleDelete(index)}
                                            >Delete</button
                                        >
                                    </div>
                                </div>
                            {/if}
                        </li>
                    {/each}
                </ul>
            {/if}
        {/await}
    {:else}
        <h2>Block Website</h2>

        <input type="url" placeholder="https://example.com" bind:value={url} />

        <input
            type="password"
            placeholder="Password to unblock"
            bind:value={password}
        />

        {#if error}
            <p class="error">{error}</p>
        {/if}

        <button onclick={async () => await handleSave()}>Block Site</button>
    {/if}
</div>

<style>
    .container {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 16px;
        min-width: 280px;
    }

    .toggle {
        padding: 6px 10px;
        background: transparent;
        color: #646cff;
        border: none;
        font-size: 13px;
        cursor: pointer;
        text-align: left;
    }

    .toggle:hover {
        text-decoration: underline;
        background-color: transparent;
    }

    h2 {
        margin: 0 0 4px 0;
        font-size: 18px;
    }

    input {
        padding: 8px 12px;
        border: 1px solid #ccc;
        border-radius: 4px;
        font-size: 14px;
    }

    input:focus {
        outline: none;
        border-color: #646cff;
    }

    button {
        padding: 10px 16px;
        background: #646cff;
        color: white;
        border: none;
        border-radius: 4px;
        font-size: 14px;
        cursor: pointer;
    }

    button:hover {
        background: #535bf2;
    }

    .error {
        margin: 0;
        color: #e53935;
        font-size: 13px;
    }

    .empty {
        margin: 0;
        color: #888;
        font-size: 14px;
    }

    ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    li {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .site-btn {
        padding: 8px 12px;
        background: #f5f5f5;
        color: #333;
        text-align: left;
        font-size: 13px;
        word-break: break-all;
    }

    .site-btn:hover {
        background: #e8e8e8;
    }

    .actions {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 8px;
        background: #fafafa;
        border-radius: 4px;
    }

    .btns {
        display: flex;
        gap: 8px;
    }

    .btns button {
        flex: 1;
        padding: 8px;
        font-size: 13px;
    }

    .update {
        background: #4caf50;
    }

    .update:hover {
        background: #43a047;
    }

    .delete {
        background: #e53935;
    }

    .delete:hover {
        background: #d32f2f;
    }
</style>
