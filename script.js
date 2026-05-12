(function () {
	const formatCount = (current, total) =>
		`${current}<span class="muted"> / ${total}</span>`

	const setupMarquees = () => {
		document.querySelectorAll('[data-marquee]').forEach(track => {
			if (track.dataset.ready === 'true') {
				return
			}

			const original = track.innerHTML
			track.innerHTML = original + original
			track.dataset.ready = 'true'
		})
	}

	const setupReveal = () => {
		const sections = document.querySelectorAll('.section-reveal')

		if (!('IntersectionObserver' in window)) {
			sections.forEach((section) => section.classList.add('is-visible'))
			return
		}

		const observer = new IntersectionObserver(
			entries => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						entry.target.classList.add('is-visible')
						observer.unobserve(entry.target)
					}
				})
			},
			{threshold: .18},
		)

		sections.forEach((section) => observer.observe(section))
	}

	const setupStagesCarousel = () => {
		const track = document.querySelector('[data-stages-track]')
		const controls = document.querySelector('[data-stages-controls]')
		const prev = document.querySelector('[data-stages-prev]')
		const next = document.querySelector('[data-stages-next]')
		const dots = document.querySelector('[data-stages-dots]')

		if (!track || !controls || !prev || !next || !dots) {
			return
		}

		const slides = Array.from(track.children)
		let index = 0

		slides.forEach((_, slideIndex) => {
			const dot = document.createElement('button')
			dot.type = 'button'
			dot.setAttribute('aria-label', `Показать этап ${slideIndex + 1}`)
			dot.addEventListener('click', () => {
				index = slideIndex
				update()
			})
			dots.append(dot)
		})

		const update = () => {
			const isMobile = window.matchMedia('(max-width: 767px)').matches
			if (!isMobile) {
				track.style.transform = ''
				slides.forEach((slide) => {
					slide.style.transform = ''
				})
				return
			}

			track.style.transform = ''
			slides.forEach((slide) => {
				slide.style.transform = `translateX(calc(${index * -100}% - ${index * 20}px))`
			})
			prev.disabled = index === 0
			next.disabled = index === slides.length - 1

			Array.from(dots.children).forEach((dot, dotIndex) => {
				dot.classList.toggle('is-active', dotIndex === index)
				dot.setAttribute('aria-current', dotIndex === index ? 'true' : 'false')
			})
		}

		prev.addEventListener('click', () => {
			index = Math.max(0, index - 1)
			update()
		})

		next.addEventListener('click', () => {
			index = Math.min(slides.length - 1, index + 1)
			update()
		})

		window.addEventListener('resize', update)
		update()
	}

	const setupPlayersCarousel = () => {
		const track = document.querySelector('[data-players-track]')
		const prevButtons = document.querySelectorAll('[data-players-prev], [data-players-prev-mobile]')
		const nextButtons = document.querySelectorAll('[data-players-next], [data-players-next-mobile]')
		const counters = document.querySelectorAll('[data-players-count], [data-players-count-mobile]')

		if (!track) {
			return
		}

		const cards = Array.from(track.children)
		let index = 0
		let timer = 0

		const visibleCount = () => (window.matchMedia('(max-width: 767px)').matches ? 1 : 3)
		const gap = () => (window.matchMedia('(max-width: 767px)').matches ? 32 : 20)

		const normalizeIndex = () => {
			const visible = visibleCount()
			if (index > cards.length - visible) {
				index = 0
			}
		}

		const update = () => {
			normalizeIndex()
			const cardWidth = cards[0].getBoundingClientRect().width
			track.style.transform = `translateX(${index * -(cardWidth + gap())}px)`

			const shown = Math.min(index + visibleCount(), cards.length)
			counters.forEach(counter =>
				counter.innerHTML = formatCount(shown, cards.length)
			)
		}

		const move = (direction) => {
			const visible = visibleCount()
			const step = visible === 1 ? 1 : 3
			index += direction * step

			if (index < 0) {
				index = cards.length - visible
			}

			if (index > cards.length - visible) {
				index = 0
			}

			update()
		}

		const restart = () => {
			window.clearInterval(timer)
			timer = window.setInterval(() => move(1), 4000)
		}

		prevButtons.forEach(button => {
			button.addEventListener('click', () => {
				move(-1)
				restart()
			})
		})

		nextButtons.forEach(button => {
			button.addEventListener('click', () => {
				move(1)
				restart()
			})
		})

		window.addEventListener('resize', () => {
			index = 0
			update()
		})

		update()
		restart()
	}

	setupMarquees()
	setupReveal()
	setupStagesCarousel()
	setupPlayersCarousel()
})()
