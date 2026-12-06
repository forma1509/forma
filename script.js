(() => {
  const templates = [...document.querySelectorAll('.template-card')];
  const select = document.getElementById('selectedTemplate');
  const nameInput = document.getElementById('businessName');
  const steps = [...document.querySelectorAll('.form-step')];
  const stepCount = document.querySelector('.step-count');
  const copyStatus = document.getElementById('copyStatus');
  const templateById = Object.fromEntries(templates.map(card => [card.dataset.id, card]));

  function selectTemplate(id) {
    templates.forEach(card => {
      const selected = card.dataset.id === id;
      card.setAttribute('aria-pressed', String(selected));
    });
    if (select && id && id !== 'custom') select.value = id;
    const match = templateById[id];
    const title = document.getElementById('summaryTemplate');
    if (title) title.textContent = match ? match.dataset.name : (id === 'custom' ? 'Your own style' : 'Choose a design');
  }

  templates.forEach(card => card.addEventListener('click', () => {
    selectTemplate(card.dataset.id);
    document.getElementById('builder').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(item => item.classList.toggle('active', item === button));
    const filter = button.dataset.filter;
    templates.forEach(card => card.classList.toggle('hidden', filter !== 'all' && card.dataset.type !== filter));
  }));

  document.querySelectorAll('.choice-chip').forEach(button => button.addEventListener('click', () => {
    button.classList.toggle('selected');
  }));

  if (select) select.addEventListener('change', () => selectTemplate(select.value));

  document.querySelector('.edit-template').addEventListener('click', () => showStep(1));
  document.querySelectorAll('.next-step').forEach(button => button.addEventListener('click', () => {
    if (currentStep() === 1) {
      if (!select.value) {
        select.focus();
        select.setCustomValidity('Please choose a starting design to continue.');
        select.reportValidity();
        select.setCustomValidity('');
        return;
      }
      selectTemplate(select.value);
      showStep(2);
    } else {
      generatePrompt();
      showStep(3);
    }
  }));
  document.querySelectorAll('.back-step').forEach(button => button.addEventListener('click', () => showStep(Math.max(1, currentStep() - 1))));

  function currentStep() { return Number(document.querySelector('.form-step.active').dataset.step); }
  function showStep(number) {
    steps.forEach(step => step.classList.toggle('active', Number(step.dataset.step) === number));
    stepCount.textContent = `STEP ${number} OF 3`;
    copyStatus.textContent = '';
  }

  function getSelectedOptions() {
    return [...document.querySelectorAll('#featureOptions input:checked')].map(input => input.value);
  }

  function generatePrompt() {
    const templateId = select.value;
    const template = templateById[templateId];
    const name = nameInput.value.trim() || '[Business or project name]';
    const businessTypes = [...document.querySelectorAll('.choice-chip.selected')].map(chip => chip.textContent.trim());
    const features = getSelectedOptions();
    const notes = document.getElementById('styleNotes').value.trim();
    const style = template ? template.dataset.style : 'A clear, welcoming, mobile-friendly design that fits the customer’s references and business';
    const prompt = [
      'WEBSITE BUILD BRIEF',
      '',
      'Act as an experienced web designer and developer. Plan and build a complete, responsive website using the requirements below. Make sensible design decisions where details are missing, and keep all content easy to replace.',
      '',
      `Business / project: ${name}`,
      `Business type: ${businessTypes.length ? businessTypes.join(', ') : '[Please confirm]'}`,
      `Starting design: ${template ? template.dataset.name : 'Custom direction'}`,
      `Design direction: ${style}`,
      `Requested pages or features: ${features.length ? features.join(', ') : '[Please confirm with the customer]'}`,
      `Additional notes: ${notes || 'No extra notes provided.'}`,
      '',
      'BUILD REQUIREMENTS',
      '• Create an attractive, coherent visual identity that fits the chosen design direction.',
      '• Make the site work well on mobile, tablet, and desktop screens.',
      '• Use accessible contrast, readable type, clear navigation, and descriptive buttons.',
      '• Include only the pages and features requested above; organize the navigation accordingly.',
      '• Use realistic placeholder copy and clearly marked image placeholders when customer content is missing.',
      '• Keep the code organized and explain how to replace text, images, contact details, and social links.',
      '• Do not invent business claims, prices, contact details, testimonials, or policies.',
      '',
      'Before finalizing, summarize the pages and features built and list any customer details still needed.'
    ].join('\n');
    document.getElementById('promptOutput').textContent = prompt;
  }

  document.getElementById('copyPrompt').addEventListener('click', async () => {
    const text = document.getElementById('promptOutput').textContent;
    try {
      await navigator.clipboard.writeText(text);
      copyStatus.textContent = 'Copied. Your prompt is ready to paste into your AI tool.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById('promptOutput'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.textContent = 'Select and copy the highlighted prompt.';
    }
  });

  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));
})();
