const SLIDE_THRESHOLD = 6;
const HOLD_DELAY = 180;
const CANCEL_DISTANCE = 80;
const STORAGE_KEY = "dock-from";

function setupDock(dock: HTMLElement) {
	const items = [...dock.querySelectorAll<HTMLAnchorElement>("[data-dock-item]")];
	const highlight = dock.querySelector<HTMLElement>("[data-dock-highlight]");
	const list = dock.querySelector<HTMLElement>("[data-dock-list]");
	if (!highlight || !list || !items.length) return;

	const current = Number(dock.dataset.current);
	const home = Math.max(current, 0);
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

	// Positions are measured in items, so the highlight survives resizes untouched.
	let position = home;
	let velocity = 0;
	let target = home;
	let frame = 0;
	let lastTime = 0;

	let press: { id: number; x: number; y: number; timer: number } | undefined;
	let sliding = false;
	let selected = -1;
	let suppressClick = false;

	const paint = () => {
		const stretch = Math.min(Math.abs(velocity) * 0.018, 0.22);
		highlight.style.setProperty("--dock-position", String(position));
		highlight.style.setProperty("--dock-stretch-x", String(1 + stretch));
		highlight.style.setProperty("--dock-stretch-y", String(1 - stretch * 0.5));
		items.forEach((item, index) => {
			const near = sliding && selected >= 0 ? Math.max(0, 1 - Math.abs(position - index)) : 0;
			item.style.setProperty("--dock-near", String(near));
		});
	};
	const snap = (to: number) => {
		cancelAnimationFrame(frame);
		frame = 0;
		position = target = to;
		velocity = 0;
		paint();
	};
	const tick = (time: number) => {
		const elapsed = Math.min((time - lastTime) / 1000, 0.032);
		lastTime = time;
		const [stiffness, damping] = sliding ? [900, 48] : [420, 28];
		const steps = 4;
		for (let step = 0; step < steps; step++) {
			velocity +=
				((target - position) * stiffness - velocity * damping) * (elapsed / steps);
			position += velocity * (elapsed / steps);
		}
		if (Math.abs(target - position) < 0.001 && Math.abs(velocity) < 0.01) {
			snap(target);
			return;
		}
		paint();
		frame = requestAnimationFrame(tick);
	};
	const moveTo = (to: number) => {
		target = to;
		if (reducedMotion.matches) snap(to);
		else if (!frame) {
			lastTime = performance.now();
			frame = requestAnimationFrame(tick);
		}
	};
	const select = (index: number) => {
		selected = index;
		items.forEach((item, itemIndex) =>
			item.toggleAttribute("data-over", itemIndex === index),
		);
		dock.toggleAttribute("data-active", index >= 0);
	};
	const reset = () => {
		clearTimeout(press?.timer);
		press = undefined;
		sliding = false;
		dock.removeAttribute("data-sliding");
		select(-1);
	};
	const leaveFor = (index: number) => {
		select(index);
		moveTo(index);
		try {
			sessionStorage.setItem(STORAGE_KEY, String(home));
		} catch {
			// Storage can be blocked; it only feeds an optional animation.
		}
	};

	const track = (x: number, y: number) => {
		const rect = dock.getBoundingClientRect();
		const outside =
			x < rect.left - CANCEL_DISTANCE ||
			x > rect.right + CANCEL_DISTANCE ||
			y < rect.top - CANCEL_DISTANCE ||
			y > rect.bottom + CANCEL_DISTANCE;
		if (outside) {
			select(-1);
			moveTo(home);
			return;
		}
		const listRect = list.getBoundingClientRect();
		const raw = ((x - listRect.left) / listRect.width) * items.length - 0.5;
		const clamped = Math.max(0, Math.min(items.length - 1, raw));
		select(Math.round(clamped));
		moveTo(clamped);
	};
	const startSliding = (x: number, y: number) => {
		if (!press || sliding) return;
		clearTimeout(press.timer);
		sliding = true;
		suppressClick = true;
		dock.setAttribute("data-sliding", "");
		dock.setPointerCapture(press.id);
		track(x, y);
	};
	const cancel = () => {
		if (!press) return;
		reset();
		moveTo(home);
	};

	dock.addEventListener("pointerdown", (event) => {
		if (!event.isPrimary) {
			cancel();
			return;
		}
		suppressClick = false;
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
			return;
		}
		const { pointerId: id, clientX: x, clientY: y } = event;
		clearTimeout(press?.timer);
		press = { id, x, y, timer: window.setTimeout(() => startSliding(x, y), HOLD_DELAY) };
	});
	// Listen on window so a quick flick that leaves the dock before capture still counts.
	window.addEventListener("pointermove", (event) => {
		if (!press || event.pointerId !== press.id) return;
		if (sliding) track(event.clientX, event.clientY);
		else if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > SLIDE_THRESHOLD) {
			startSliding(event.clientX, event.clientY);
		}
	});
	window.addEventListener("pointerup", (event) => {
		if (!press || event.pointerId !== press.id) return;
		if (!sliding) {
			reset();
			return;
		}
		track(event.clientX, event.clientY);
		const index = selected;
		const link = items[index];
		reset();
		if (!link || link.getAttribute("aria-current") === "page") {
			moveTo(home);
			return;
		}
		leaveFor(index);
		location.assign(link.href);
	});
	window.addEventListener("pointercancel", (event) => {
		if (event.pointerId === press?.id) cancel();
	});
	dock.addEventListener("lostpointercapture", (event) => {
		// Links lose their implicit touch capture when the dock takes over; ignore those.
		if (event.target === dock && sliding) cancel();
	});
	dock.addEventListener("contextmenu", (event) => {
		// A touch hold means "slide" here, not "open the link menu".
		if (press) event.preventDefault();
	});
	dock.addEventListener(
		"click",
		(event) => {
			if (suppressClick && event.detail !== 0) {
				suppressClick = false;
				event.preventDefault();
				event.stopPropagation();
				return;
			}
			if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			const index = items.findIndex(
				(item) => event.target instanceof Node && item.contains(event.target),
			);
			if (index >= 0) leaveFor(index);
		},
		{ capture: true },
	);

	// A page restored from the back/forward cache still shows where the user went.
	window.addEventListener("pageshow", (event) => {
		if (!event.persisted) return;
		reset();
		snap(home);
	});

	// Without cross-document transitions, carry the highlight over from the last page.
	let from: string | null = null;
	try {
		from = sessionStorage.getItem(STORAGE_KEY);
		sessionStorage.removeItem(STORAGE_KEY);
	} catch {
		// See leaveFor.
	}
	if (from !== null && current >= 0 && !("onpagereveal" in window) && !reducedMotion.matches) {
		snap(Number(from));
		moveTo(home);
	}
}

const dock = document.querySelector<HTMLElement>("[data-dock]");
if (dock) setupDock(dock);
