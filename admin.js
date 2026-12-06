(() => {
  const config = window.FORMA_SUPABASE || {};
  const validConfig = config.url && config.publishableKey && !config.url.includes('YOUR_PROJECT_REF') && !config.publishableKey.includes('YOUR_SUPABASE');
  const setupNotice = document.getElementById('setupNotice');
  const loginPanel = document.getElementById('loginPanel');
  const commandPanel = document.getElementById('commandPanel');
  if (!validConfig || !window.supabase) {
    setupNotice.classList.remove('hidden');
    return;
  }

  const client = window.supabase.createClient(config.url, config.publishableKey);
  const loginForm = document.getElementById('loginForm');
  const loginMessage = document.getElementById('loginMessage');
  const commandForm = document.getElementById('commandForm');
  const commandInput = document.getElementById('commandInput');
  const commandMessage = document.getElementById('commandMessage');
  const promptText = document.getElementById('promptText');

  function showSignedIn(isSignedIn) {
    loginPanel.classList.toggle('hidden', isSignedIn);
    commandPanel.classList.toggle('hidden', !isSignedIn);
  }

  client.auth.getSession().then(({ data }) => showSignedIn(Boolean(data.session)));
  client.auth.onAuthStateChange((_event, session) => showSignedIn(Boolean(session)));

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    loginMessage.classList.remove('good');
    loginMessage.textContent = 'Signing in…';
    const { error } = await client.auth.signInWithPassword({
      email: document.getElementById('ownerEmail').value.trim(),
      password: document.getElementById('ownerPassword').value,
    });
    loginMessage.textContent = error ? error.message : 'Signed in.';
    if (!error) loginMessage.classList.add('good');
  });

  document.getElementById('signOut').addEventListener('click', async () => {
    await client.auth.signOut();
    document.getElementById('resultPanel').classList.add('hidden');
  });

  commandInput.addEventListener('input', () => {
    document.getElementById('charCount').textContent = `${commandInput.value.length.toLocaleString()} / 2,000`;
  });

  commandForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    commandMessage.classList.remove('good');
    const command = commandInput.value.trim();
    if (command.length < 4) {
      commandMessage.textContent = 'Add a little more detail so your AI can make the right change.';
      commandInput.focus();
      return;
    }
    const submit = commandForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = 'Preparing your prompt…';
    commandMessage.textContent = '';
    const { data, error } = await client.functions.invoke('owner-command', { body: { command } });
    submit.disabled = false;
    submit.innerHTML = 'Prepare my AI prompt <span>→</span>';
    if (error || data?.error) {
      commandMessage.textContent = data?.error || error.message || 'Could not prepare the prompt. Check your Supabase setup.';
      return;
    }
    promptText.textContent = data.prompt;
    document.getElementById('resultPanel').classList.remove('hidden');
    commandMessage.textContent = 'Your command was saved and the prompt is ready.';
    commandMessage.classList.add('good');
    document.getElementById('resultPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('copyPrompt').addEventListener('click', async (event) => {
    try {
      await navigator.clipboard.writeText(promptText.textContent);
      event.currentTarget.innerHTML = 'Copied <span>✓</span>';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(promptText);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      event.currentTarget.innerHTML = 'Select and copy <span>↕</span>';
    }
  });
})();
