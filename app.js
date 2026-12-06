/* =========================================================================
   NUDE.ATELIER — Интерактив для женской витрины и умной ручной записи
   ========================================================================= */

document.addEventListener('DOMContentLoaded', () => {
  // Контакты демо-студии (легко меняются под любую реальную студию)
  const STUDIO_CONTACTS = {
    telegramUsername: 'nude_atelier_demo',
    whatsappPhone: '79001234567',
    addressText: 'ул. Светланская, 42, 2 этаж, каб. 204'
  };

  // Состояние конструктора ручной записи
  const bookingState = {
    service: 'Маникюр + укрепление и цвет',
    condition: 'Есть старое покрытие (нужно снятие)',
    timeWindow: 'Будни вечер (после 18:00)',
    styleNote: '',
    clientName: ''
  };

  const toastEl = document.getElementById('toast');
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  // 1. ФИЛЬТРАЦИЯ ПОРТФОЛИО
  const filterButtons = document.querySelectorAll('.filter-pill');
  const workCards = document.querySelectorAll('.work-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.dataset.filter;
      workCards.forEach((card) => {
        if (category === 'all' || card.dataset.category === category) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // 2. ТАБЫ ПРАЙСА
  const priceTabs = document.querySelectorAll('.price-tab');
  const priceLists = document.querySelectorAll('.price-list');

  priceTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      priceTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      const target = tab.dataset.priceTab;
      priceLists.forEach((list) => {
        list.classList.toggle('active', list.id === `price-${target}`);
      });
    });
  });

  // 3. ПРЕДПРОСМОТР ЗАЯВКИ В МЕССЕНДЖЕР
  const previewTextEl = document.getElementById('bookingPreviewText');
  const nameInput = document.getElementById('clientNameInput');

  function buildBookingMessage() {
    const namePart = bookingState.clientName.trim()
      ? `Меня зовут ${bookingState.clientName.trim()}. `
      : '';
    const stylePart = bookingState.styleNote
      ? `\nРеференс из портфолио: «${bookingState.styleNote}».`
      : '';

    return (
      `Привет, Алина! ${namePart}Хочу записаться в студию ✨\n` +
      `• Услуга: ${bookingState.service}\n` +
      `• Сейчас: ${bookingState.condition}\n` +
      `• Удобно: ${bookingState.timeWindow}` +
      stylePart +
      `\n\nПодскажите, пожалуйста, какие окошки свободны?`
    );
  }

  function updatePreview() {
    if (previewTextEl) {
      previewTextEl.textContent = buildBookingMessage();
    }
  }

  // Выбор чипов в конструкторе
  function bindChipGroup(groupId, stateKey) {
    const group = document.getElementById(groupId);
    if (!group) return;

    const chips = group.querySelectorAll('.choice-chip');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('selected'));
        chip.classList.add('selected');
        bookingState[stateKey] = chip.dataset.value;

        // Если клиент сам переключил услугу, сбросим привязанный стиль если он не подходит
        if (stateKey === 'service') {
          bookingState.styleNote = '';
        }
        updatePreview();
      });
    });
  }

  bindChipGroup('serviceChoices', 'service');
  bindChipGroup('conditionChoices', 'condition');
  bindChipGroup('timeChoices', 'timeWindow');

  if (nameInput) {
    nameInput.addEventListener('input', (e) => {
      bookingState.clientName = e.target.value;
      updatePreview();
    });
  }

  // 4. КНОПКИ «ХОЧУ ТАК ЖЕ» НА ФОТО РАБОТ
  document.querySelectorAll('.btn-want').forEach((btn) => {
    btn.addEventListener('click', () => {
      const styleTitle = btn.dataset.style || '';
      const mappedService = btn.dataset.service || '';

      bookingState.styleNote = styleTitle;
      if (mappedService) {
        bookingState.service = mappedService;
        const serviceGroup = document.getElementById('serviceChoices');
        if (serviceGroup) {
          serviceGroup.querySelectorAll('.choice-chip').forEach((chip) => {
            chip.classList.toggle('selected', chip.dataset.value === mappedService);
          });
        }
      }

      updatePreview();
      const bookingSection = document.getElementById('booking');
      if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      showToast(`Добавили в заявку: «${styleTitle}»`);
    });
  });

  // 5. ОТПРАВКА В TELEGRAM / WHATSAPP И КОПИРОВАНИЕ
  const btnTg = document.getElementById('sendTgBtn');
  const btnWa = document.getElementById('sendWaBtn');
  const btnCopy = document.getElementById('copyBookingBtn');

  if (btnTg) {
    btnTg.addEventListener('click', () => {
      const text = encodeURIComponent(buildBookingMessage());
      window.open(`https://t.me/${STUDIO_CONTACTS.telegramUsername}?text=${text}`, '_blank', 'noopener');
    });
  }

  if (btnWa) {
    btnWa.addEventListener('click', () => {
      const text = encodeURIComponent(buildBookingMessage());
      window.open(`https://wa.me/${STUDIO_CONTACTS.whatsappPhone}?text=${text}`, '_blank', 'noopener');
    });
  }

  if (btnCopy) {
    btnCopy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(buildBookingMessage());
        showToast('Текст заявки скопирован — можно вставить в любой чат');
      } catch {
        showToast('Скопируйте текст из рамки выше');
      }
    });
  }

  // 6. FAQ АККОРДЕОН
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach((el) => el.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  // 7. КОПИРОВАНИЕ АДРЕСА
  const copyAddrBtn = document.getElementById('copyAddressBtn');
  if (copyAddrBtn) {
    copyAddrBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(STUDIO_CONTACTS.addressText);
        showToast('Адрес скопирован в буфер обмена');
      } catch {
        showToast(STUDIO_CONTACTS.addressText);
      }
    });
  }

  updatePreview();
});
