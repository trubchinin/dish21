// ===== SLIDER (variant 21: square dots, bottom-center, no arrows) =====
(function () {
	const slider = document.getElementById('hero');
	if (!slider) return;
	const slides = Array.from(slider.querySelectorAll('.slide'));
	const dotsBox = slider.querySelector('.slider-controls');
	const dots = [];
	let i = 0,
		timer = null;
	function show(n) {
		slides[i].classList.remove('is-active');
		dots[i].setAttribute('aria-current', 'false');
		i = (n + slides.length) % slides.length;
		slides[i].classList.add('is-active');
		dots[i].setAttribute('aria-current', 'true');
	}
	slides.forEach((_, idx) => {
		const b = document.createElement('button');
		b.className = 'dot';
		b.type = 'button';
		b.setAttribute('aria-label', 'Слайд ' + (idx + 1));
		b.addEventListener('click', () => {
			stop();
			show(idx);
		});
		dotsBox.appendChild(b);
		dots.push(b);
	});
	show(0);
	function start() {
		timer = setInterval(() => show(i + 1), 5000);
	}
	function stop() {
		if (timer) {
			clearInterval(timer);
			timer = null;
		}
	}
	slider.addEventListener('mouseenter', stop);
	slider.addEventListener('mouseleave', start);
	start();
	console.log('[LR3] Slider initialized, slides=', slides.length);
})();

// ===== FORM VALIDATION =====
(function () {
	// Register form basic checks
	const reg = document.getElementById('regForm');
	if (reg) {
		reg.addEventListener('submit', (e) => {
			const email = document.getElementById('email');
			const pwd = document.getElementById('pwd');
			const site = document.getElementById('site');
			let ok = true,
				msg = [];
			if (pwd.value.length < 6) {
				ok = false;
				msg.push('Пароль має містити не менше 6 символів');
			}
			if (site.value && !/^https?:\/\//i.test(site.value)) {
				ok = false;
				msg.push('URL сайту має починатися з http:// або https://');
			}
			if (email.validity.typeMismatch) {
				ok = false;
				msg.push('Невірний формат e-mail');
			}
			if (!ok) {
				e.preventDefault();
				alert(msg.join('\n'));
			}
		});
	}

	// Contacts form: phone +38 (0xx) xxx-xx-xx
	const cf = document.getElementById('contactForm');
	function phoneOK(v) {
		return /^\+38\s\(0\d{2}\)\s\d{3}-\d{2}-\d{2}$/.test(v.trim());
	}
	if (cf) {
		const ph = document.getElementById('cphone');
		// simple formatter: keep digits, apply mask while typing
		ph.addEventListener('input', () => {
			const d = ph.value.replace(/\D/g, '').slice(0, 12); // +38(0xx)xxx-xx-xx -> 12 digits
			let out = '+38 (';
			if (d.length >= 3) out += d.slice(2, 5) + ') ';
			else {
				ph.value = '+38 (' + d.slice(2);
				return;
			}
			if (d.length >= 8)
				out +=
					d.slice(5, 8) +
					'-' +
					d.slice(8, 10) +
					'-' +
					d.slice(10, 12);
			else if (d.length >= 5) out += d.slice(5);
			ph.value = out;
		});
		cf.addEventListener('submit', (e) => {
			const v = document.getElementById('cphone').value;
			const em = document.getElementById('cemail');
			if (!phoneOK(v) || em.validity.typeMismatch) {
				e.preventDefault();
				alert(
					'Телефон має бути у форматі +38 (0xx) xxx-xx-xx та коректний e-mail'
				);
			}
		});
	}

	// Catalog: product code in [1000..10000]
	const codeForm = document.getElementById('codeForm');
	if (codeForm) {
		codeForm.addEventListener('submit', (e) => {
			e.preventDefault();
			const el = document.getElementById('productCode');
			const span = document.getElementById('codeMsg');
			const n = parseInt(el.value, 10);
			if (Number.isNaN(n) || n < 1000 || n > 10000) {
				span.textContent = 'Код має бути числом від 1000 до 10000';
				span.className = 'small msg-err';
			} else {
				span.textContent = 'Код валідний';
				span.className = 'small msg-ok';
			}
		});
	}
})();

// ===== SORTING (ignore leading digits in first column if table has data-ignore-leading-digits="true") =====
(function () {
	const tables = Array.from(document.querySelectorAll('table.sortable'));
	if (tables.length === 0) return;
	function stripDigits(s) {
		return s.toString().replace(/^\d+/, '');
	}
	function sortTable(table, col) {
		const body = table.tBodies[0];
		const rows = Array.from(body.querySelectorAll('tr'));
		const ignore =
			table.dataset.ignoreLeadingDigits === 'true' && col === 0;
		const ths = table.tHead.querySelectorAll('th');
		const prev = table.dataset.sortDir === 'asc';
		ths.forEach((th) => th.classList.remove('sort-asc', 'sort-desc'));
		rows.sort((a, b) => {
			let A = a.children[col].textContent.trim();
			let B = b.children[col].textContent.trim();
			if (ignore) {
				A = stripDigits(A);
				B = stripDigits(B);
			}
			const aNum = parseFloat(A.replace(',', '.'));
			const bNum = parseFloat(B.replace(',', '.'));
			let cmp;
			if (!Number.isNaN(aNum) && !Number.isNaN(bNum)) cmp = aNum - bNum;
			else
				cmp = A.localeCompare(B, 'uk', {
					numeric: true,
					sensitivity: 'base',
				});
			return prev ? -cmp : cmp;
		});
		rows.forEach((r) => body.appendChild(r));
		table.dataset.sortDir = prev ? 'desc' : 'asc';
		ths[col].classList.add(prev ? 'sort-desc' : 'sort-asc');
		console.log(
			'[LR3] Sorted column',
			col,
			'asc?',
			!prev,
			'ignoreLeadingDigits?',
			ignore
		);
	}
	tables.forEach((table) => {
		table.tHead.querySelectorAll('th').forEach((th, idx) => {
			th.addEventListener('click', () => sortTable(table, idx));
		});
	});
})();
