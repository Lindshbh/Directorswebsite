/* ========================================
   LINDSAY HARTLEY — Director & Writer
   Scrolling layout with inline previews
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

    // Load gallery data
    let galleryData = {};
    fetch('gallery-data.json')
        .then(r => r.json())
        .then(data => {
            galleryData = data;
            // Add play icon to cards that have trailers
            document.querySelectorAll('.film-card, .featured-card').forEach(card => {
                const folder = card.getAttribute('data-folder');
                if (folder && data[folder] && data[folder].trailer) {
                    const icon = document.createElement('div');
                    icon.className = 'card-play-icon';
                    icon.innerHTML = '&#9654;';
                    card.appendChild(icon);
                }
            });
        })
        .catch(() => {});

    // ==========================================
    // STAGGERED TITLE ENTRANCE
    // ==========================================
    document.querySelectorAll('.film-card').forEach((card, i) => {
        card.style.animationDelay = (0.6 + i * 0.06) + 's';
    });

    // ==========================================
    // CUSTOM CURSOR
    // ==========================================
    const cursor = document.getElementById('cursor');
    let cursorX = 0, cursorY = 0, cursorCurrentX = 0, cursorCurrentY = 0;

    document.addEventListener('mousemove', (e) => {
        cursorX = e.clientX;
        cursorY = e.clientY;
        cursor.classList.add('visible');
    });

    document.addEventListener('mouseleave', () => {
        cursor.classList.remove('visible');
    });

    function animateCursor() {
        cursorCurrentX += (cursorX - cursorCurrentX) * 0.35;
        cursorCurrentY += (cursorY - cursorCurrentY) * 0.35;
        cursor.style.left = cursorCurrentX + 'px';
        cursor.style.top = cursorCurrentY + 'px';
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Expand cursor on interactive elements
    document.querySelectorAll('a, button, .film-card, .featured-card, .pill').forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
    });

    // ==========================================
    // CATEGORY FILTERS
    // ==========================================
    const filterBtns = document.querySelectorAll('.filters .pill');
    const filmLinks = document.querySelectorAll('.film-card, .featured-card');

    filterBtns.forEach(btn => {
        // Hover preview: show only matching cards
        btn.addEventListener('mouseenter', () => {
            const filter = btn.dataset.filter;
            if (filter === 'all') return;
            filmLinks.forEach(link => {
                const cat = link.getAttribute('data-cat');
                link.style.opacity = cat === filter ? '1' : '0.05';
                link.style.transition = 'opacity 0.3s ease';
            });
        });
        btn.addEventListener('mouseleave', () => {
            // Only reset if no pill is actively clicked
            const activePill = document.querySelector('.filters .pill.active');
            if (!activePill) {
                filmLinks.forEach(link => {
                    link.style.opacity = '';
                });
            }
        });
        btn.addEventListener('click', () => {
            const wasActive = btn.classList.contains('active');
            filterBtns.forEach(b => b.classList.remove('active'));
            // Toggle: if was active, deselect (show all); otherwise activate
            const filter = wasActive ? 'all' : btn.dataset.filter;
            if (!wasActive) btn.classList.add('active');
            // Expand grid when filtering
            const fg = document.getElementById('filmGrid');
            const vw = document.getElementById('viewAllWrap');
            if (fg) fg.classList.remove('collapsed');
            if (vw) {
                if (filter === 'all') {
                    fg.classList.add('collapsed');
                    vw.classList.remove('hidden');
                } else {
                    vw.classList.add('hidden');
                }
            }
            filmLinks.forEach(link => {
                if (filter === 'all') {
                    link.classList.remove('filtered-out');
                    link.classList.remove('filtered-in');
                } else {
                    const cat = link.getAttribute('data-cat');
                    link.classList.toggle('filtered-out', cat !== filter);
                    link.classList.toggle('filtered-in', cat === filter);
                }
            });
            // Section divider
            const sectionDivider = document.querySelector('.section-divider');
            if (false) {
                if (filter === 'all') {
                    featuredRow.style.display = '';
                    if (sectionDivider) sectionDivider.style.display = '';
                } else {
                    // Show featured row only if it has cards matching the filter
                    const featuredCards = featuredRow.querySelectorAll('.featured-card');
                    let anyMatch = false;
                    featuredCards.forEach(fc => {
                        const fcat = fc.getAttribute('data-cat');
                        fc.style.display = fcat === filter ? '' : 'none';
                        if (fcat === filter) anyMatch = true;
                    });
                    featuredRow.style.display = anyMatch ? '' : 'none';
                    if (sectionDivider) sectionDivider.style.display = anyMatch ? '' : 'none';
                }
            }
        });
    });

    // ==========================================
    // PROJECT DETAIL OVERLAY
    // ==========================================
    const projectOverlay = document.getElementById('projectOverlay');
    const projectClose = document.getElementById('projectClose');
    const projectTitle = document.getElementById('projectTitle');
    const projectTags = document.getElementById('projectTags');
    const projectGallery = document.getElementById('projectGallery');

    filmLinks.forEach(card => {
        card.addEventListener('click', (e) => {
            e.preventDefault();
            const folder = card.getAttribute('data-folder');
            const titleEl = card.querySelector('.card-title');
            const title = titleEl ? titleEl.textContent.trim() : 'Untitled';
            const cat = card.getAttribute('data-cat');

            projectTitle.textContent = title;
            projectTags.innerHTML = '<button class="pill project-home-pill">Home</button><span class="pill pill-active">Director</span><span class="pill pill-active">' + cat.charAt(0).toUpperCase() + cat.slice(1) + '</span>';

            // Load gallery
            projectGallery.innerHTML = '';

            if (folder && galleryData[folder]) {
                const entry = galleryData[folder];
                const images = entry.images || [];
                const trailer = entry.trailer || null;
                const logline = entry.logline || null;
                const role = entry.role || 'Director';
                const network = entry.network || cat.charAt(0).toUpperCase() + cat.slice(1);
                const year = entry.year || card.querySelector('.card-year')?.textContent || '';

                // Hero still (first image, displayed large)
                if (images.length > 0) {
                    const heroWrap = document.createElement('div');
                    heroWrap.className = 'project-hero-still';
                    heroWrap.innerHTML = '<img src="' + images[0] + '" alt="' + title + '">';
                    projectGallery.appendChild(heroWrap);
                }

                // Project info block
                const infoBlock = document.createElement('div');
                infoBlock.className = 'project-info';
                let infoHTML = '<div class="project-info-meta">';
                infoHTML += '<span class="project-info-year">' + year + '</span>';
                infoHTML += '<span class="project-info-sep">&middot;</span>';
                infoHTML += '<span class="project-info-network">' + network + '</span>';
                infoHTML += '<span class="project-info-sep">&middot;</span>';
                infoHTML += '<span class="project-info-role">' + role + '</span>';
                infoHTML += '</div>';
                if (logline) {
                    infoHTML += '<p class="project-info-logline">' + logline + '</p>';
                }
                infoBlock.innerHTML = infoHTML;
                projectGallery.appendChild(infoBlock);

                // Add trailer if exists
                if (trailer) {
                    const videoWrap = document.createElement('div');
                    videoWrap.className = 'project-video';

                    if (trailer.includes('youtube.com') || trailer.includes('vimeo.com') || trailer.includes('dailymotion.com')) {
                        var src = trailer;
                        if (src.includes('youtube.com') && !src.includes('autoplay=1')) {
                            src += (src.includes('?') ? '&' : '?') + 'autoplay=1&mute=1&cc_load_policy=0&iv_load_policy=3&hl=en&cc_lang_pref=none';
                        }
                        if (src.includes('vimeo.com') && !src.includes('autoplay=1')) {
                            src += (src.includes('?') ? '&' : '?') + 'autoplay=1&muted=1';
                        }
                        videoWrap.innerHTML = '<iframe src="' + src + '" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
                    } else {
                        videoWrap.innerHTML = '<video controls autoplay muted preload="metadata"><source src="' + trailer + '" type="video/mp4"></video>';
                    }
                    projectGallery.appendChild(videoWrap);
                }

                // Add images — use layout if available, otherwise flat grid
                if (entry.layout) {
                    entry.layout.forEach(block => {
                        if (block.type === 'wide') {
                            const wrap = document.createElement('div');
                            wrap.className = 'gallery-wide';
                            const img = document.createElement('img');
                            img.src = block.src;
                            img.alt = title + ' - production still';
                            img.loading = 'lazy';
                            wrap.appendChild(img);
                            projectGallery.appendChild(wrap);
                        } else if (block.type === 'pair') {
                            const wrap = document.createElement('div');
                            wrap.className = 'gallery-pair';
                            block.src.forEach(s => {
                                const img = document.createElement('img');
                                img.src = s;
                                img.alt = title + ' - production still';
                                img.loading = 'lazy';
                                wrap.appendChild(img);
                            });
                            projectGallery.appendChild(wrap);
                        } else if (block.type === 'trio') {
                            const wrap = document.createElement('div');
                            wrap.className = 'gallery-trio';
                            block.src.forEach(s => {
                                const img = document.createElement('img');
                                img.src = s;
                                img.alt = title + ' - production still';
                                img.loading = 'lazy';
                                wrap.appendChild(img);
                            });
                            projectGallery.appendChild(wrap);
                        }
                    });
                } else {
                    images.forEach(imgSrc => {
                        const img = document.createElement('img');
                        img.src = imgSrc;
                        img.alt = title + ' - production still';
                        img.loading = 'lazy';
                        projectGallery.appendChild(img);
                    });
                }
                // Add blur-to-sharp loading effect
                projectGallery.querySelectorAll('img').forEach(img => {
                    if (img.complete) { img.classList.add('loaded'); }
                    else { img.addEventListener('load', () => img.classList.add('loaded')); }
                });

                // Add back-to-top button at end of gallery
                const topBtn = document.createElement('button');
                topBtn.className = 'gallery-top-btn';
                topBtn.textContent = '↑ Back to Top';
                topBtn.addEventListener('click', () => {
                    projectOverlay.scrollTo({ top: 0, behavior: 'smooth' });
                });
                projectGallery.appendChild(topBtn);
            } else {
                projectGallery.innerHTML = '<p style="text-align:center;color:#4a4640;font-size:13px;letter-spacing:2px;text-transform:uppercase;padding:80px 0;">Gallery coming soon</p>';
            }

            // Make Home pill clickable
            const homePill = projectTags.querySelector('.project-home-pill');
            if (homePill) {
                homePill.addEventListener('click', () => closeProject());
            }

            // Film cut transition
            const filmCut = document.getElementById('filmCut');
            filmCut.classList.add('flash');
            setTimeout(() => {
                projectOverlay.classList.add('open');
                projectOverlay.scrollTop = 0;
                document.body.style.overflow = 'hidden';
                filmCut.classList.remove('flash');
            }, 200);

            // Close any inline preview
            if (activePreview) {
                activePreview.classList.remove('active');
                activePreview.innerHTML = '';
                activePreview = null;
            }
        });
    });

    const projectHomeBtn = document.getElementById('projectHomeBtn');

    function closeProject() {
        const filmCut = document.getElementById('filmCut');
        const progressBar = document.getElementById('galleryProgress');
        filmCut.classList.add('flash');
        setTimeout(() => {
            projectOverlay.classList.remove('open');
            document.body.style.overflow = '';
            projectGallery.querySelectorAll('video').forEach(v => v.pause());
            projectGallery.querySelectorAll('iframe').forEach(f => f.src = '');
            if (progressBar) progressBar.classList.remove('visible');
            filmCut.classList.remove('flash');
        }, 200);
    }

    if (projectHomeBtn) {
        projectHomeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            closeProject();
        });
    }

    // About link inside project overlay
    document.querySelectorAll('.project-about-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            projectOverlay.classList.remove('open');
            projectGallery.querySelectorAll('video').forEach(v => v.pause());
            projectGallery.querySelectorAll('iframe').forEach(f => f.src = '');
            aboutOverlay.classList.add('open');
        });
    });

    // ==========================================
    // ABOUT OVERLAY
    // ==========================================
    const aboutOverlay = document.getElementById('aboutOverlay');
    const aboutClose = document.getElementById('aboutClose');

    document.querySelectorAll('a[href="#about"], .mobile-menu-link[href="#about"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            aboutOverlay.classList.add('open');
            document.body.style.overflow = 'hidden';
        });
    });

    aboutClose.addEventListener('click', () => {
        aboutOverlay.classList.remove('open');
        document.body.style.overflow = '';
    });

    const aboutHomeBtn = document.getElementById('aboutHomeBtn');
    if (aboutHomeBtn) {
        aboutHomeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            aboutOverlay.classList.remove('open');
            document.body.style.overflow = '';
        });
    }

    // ==========================================
    // SOUND TOGGLE
    // ==========================================
    const soundToggle = document.getElementById('soundToggle');
    const bgReelVideo = document.getElementById('bgReelVideo');

    if (soundToggle && bgReelVideo) {
        let isMuted = true;
        soundToggle.addEventListener('click', () => {
            if (isMuted) {
                // Swap to audio version
                const currentTime = bgReelVideo.currentTime;
                bgReelVideo.src = 'assets/bg-reel-audio.mp4';
                bgReelVideo.currentTime = currentTime;
                bgReelVideo.muted = false;
                bgReelVideo.play().catch(() => {});
            } else {
                // Swap back to muted version
                const currentTime = bgReelVideo.currentTime;
                bgReelVideo.src = 'assets/bg-reel.mp4';
                bgReelVideo.currentTime = currentTime;
                bgReelVideo.muted = true;
                bgReelVideo.play().catch(() => {});
            }
            isMuted = !isMuted;
            if (!isMuted) {
                soundToggle.classList.add('active');
                soundToggle.innerHTML = '&#9836; Sound';
            } else {
                soundToggle.classList.remove('active');
                soundToggle.innerHTML = '&#9834; Sound';
            }
        });
    }

    // ==========================================
    // MINI OVERLAYS (Writer / Actress)
    // ==========================================
    // ROMANCE REEL HOVER PREVIEW
    // ==========================================
    const romancePill = document.getElementById('romanceReelPill');
    const romancePreview = document.getElementById('romanceReelPreview');
    const romanceVideo = romancePreview ? romancePreview.querySelector('video') : null;
    if (romancePill && romancePreview && romanceVideo) {
        romancePill.addEventListener('mouseenter', () => {
            romancePreview.style.display = 'block';
            romanceVideo.currentTime = 0;
            romanceVideo.play().catch(() => {});
        });
        romancePill.addEventListener('mouseleave', () => {
            romancePreview.style.display = 'none';
            romanceVideo.pause();
        });
    }

    // ==========================================
    const writerOverlay = document.getElementById('writerOverlay');
    const actressOverlay = document.getElementById('actressOverlay');
    const producerOverlay = document.getElementById('producerOverlay');
    const writerBtn = document.getElementById('writerBtn');
    const actressBtn = document.getElementById('actressBtn');
    const producerBtn = document.getElementById('producerBtn');
    const writerClose = document.getElementById('writerClose');
    const actressClose = document.getElementById('actressClose');
    const producerClose = document.getElementById('producerClose');

    if (writerBtn) {
        writerBtn.addEventListener('click', () => {
            writerOverlay.classList.add('open');
        });
    }
    if (actressBtn) {
        actressBtn.addEventListener('click', () => {
            actressOverlay.classList.add('open');
        });
    }
    if (producerBtn) {
        producerBtn.addEventListener('click', () => {
            producerOverlay.classList.add('open');
        });
    }
    if (writerClose) {
        writerClose.addEventListener('click', () => writerOverlay.classList.remove('open'));
    }
    if (actressClose) {
        actressClose.addEventListener('click', () => actressOverlay.classList.remove('open'));
    }
    if (producerClose) {
        producerClose.addEventListener('click', () => producerOverlay.classList.remove('open'));
    }
    [writerOverlay, actressOverlay, producerOverlay].forEach(overlay => {
        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) overlay.classList.remove('open');
            });
        }
    });

    // ==========================================
    // LIGHTBOX
    // ==========================================
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');

    document.querySelectorAll('.bts-clickable').forEach(img => {
        img.addEventListener('click', () => {
            lightboxImg.src = img.src;
            lightbox.classList.add('open');
        });
    });

    lightboxClose.addEventListener('click', () => {
        lightbox.classList.remove('open');
    });

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            lightbox.classList.remove('open');
        }
    });

    // ==========================================
    // HAMBURGER MENU
    // ==========================================
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');

    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('open');
            mobileMenu.classList.toggle('open');
        });

        // Close menu when a link is clicked
        mobileMenu.querySelectorAll('.mobile-menu-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('open');
                mobileMenu.classList.remove('open');
            });
        });
    }

    // Close overlays on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (lightbox.classList.contains('open')) {
                lightbox.classList.remove('open');
                return;
            }
            if (contactOverlay && contactOverlay.classList.contains('open')) {
                contactOverlay.classList.remove('open');
                document.body.style.overflow = '';
                return;
            }
            if (writerOverlay && writerOverlay.classList.contains('open')) {
                writerOverlay.classList.remove('open');
                return;
            }
            if (actressOverlay && actressOverlay.classList.contains('open')) {
                actressOverlay.classList.remove('open');
                return;
            }
            if (projectOverlay.classList.contains('open')) {
                projectOverlay.classList.remove('open');
                document.body.style.overflow = '';
                projectGallery.querySelectorAll('video').forEach(v => v.pause());
            }
            if (aboutOverlay.classList.contains('open')) {
                aboutOverlay.classList.remove('open');
                document.body.style.overflow = '';
            }
        }
    });

    // ==========================================
    // CONTACT FORM OVERLAY
    // ==========================================
    const contactOverlay = document.getElementById('contactOverlay');
    const contactClose = document.getElementById('contactClose');
    const contactForm = document.getElementById('contactForm');
    const contactThanks = document.getElementById('contactThanks');

    document.querySelectorAll('a[href="#contact"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            contactOverlay.classList.add('open');
            document.body.style.overflow = 'hidden';
            // Close about overlay if open
            if (aboutOverlay && aboutOverlay.classList.contains('open')) {
                aboutOverlay.classList.remove('open');
            }
            // Close mobile menu if open
            if (hamburger) hamburger.classList.remove('open');
            if (mobileMenu) mobileMenu.classList.remove('open');
        });
    });

    if (contactClose) {
        contactClose.addEventListener('click', () => {
            contactOverlay.classList.remove('open');
            document.body.style.overflow = '';
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = new FormData(contactForm);
            fetch(contactForm.action, {
                method: 'POST',
                body: data,
                headers: { 'Accept': 'application/json' }
            }).then(response => {
                if (response.ok) {
                    contactForm.style.display = 'none';
                    contactThanks.style.display = 'block';
                }
            });
        });
    }

    // ==========================================
    // SCROLL ARROW — smooth scroll to films
    // ==========================================
    const scrollArrow = document.querySelector('.scroll-arrow');
    const filmsSection = document.querySelector('.films-section');
    if (scrollArrow && filmsSection) {
        scrollArrow.addEventListener('click', () => {
            filmsSection.scrollIntoView({ behavior: 'smooth' });
        });
        scrollArrow.style.cursor = 'pointer';
    }

    // ==========================================
    // TIMELINE BAR ANIMATION
    // ==========================================
    const timelineBars = document.querySelectorAll('.timeline-bar');
    if (timelineBars.length > 0) {
        const timelineObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const bars = entry.target.querySelectorAll('.timeline-bar');
                    bars.forEach((bar, i) => {
                        setTimeout(() => {
                            bar.style.height = bar.getAttribute('data-height') + 'px';
                            bar.classList.add('visible');
                        }, i * 150);
                    });
                    timelineObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        const track = document.querySelector('.timeline-track');
        if (track) timelineObserver.observe(track);
    }

    // (Vimeo deferred load removed — now using local mp4)

    // ==========================================
    // PRELOAD HOVER CLIPS (first 6 after page load)
    // ==========================================
    setTimeout(() => {
        if (!galleryData) return;
        let preloaded = 0;
        for (const [film, entry] of Object.entries(galleryData)) {
            if (preloaded >= 6) break;
            if (entry.clip) {
                const link = document.createElement('link');
                link.rel = 'prefetch';
                link.href = entry.clip;
                document.head.appendChild(link);
                preloaded++;
            }
        }
    }, 3000);

    // ==========================================
    // GALLERY SCROLL PROGRESS BAR
    // ==========================================
    const progressBar = document.getElementById('galleryProgress');
    if (projectOverlay && progressBar) {
        projectOverlay.addEventListener('scroll', () => {
            if (!projectOverlay.classList.contains('open')) return;
            const scrollTop = projectOverlay.scrollTop;
            const scrollHeight = projectOverlay.scrollHeight - projectOverlay.clientHeight;
            if (scrollHeight > 0) {
                const progress = (scrollTop / scrollHeight) * 100;
                progressBar.style.width = progress + '%';
                if (!progressBar.classList.contains('visible')) {
                    progressBar.classList.add('visible');
                }
            }
        });
    }

    // ==========================================
    // KEYBOARD NAVIGATION
    // ==========================================
    const allFilmLinks = Array.from(document.querySelectorAll('.film-card, .featured-card'));
    let currentFilmIndex = -1;

    document.addEventListener('keydown', (e) => {
        // Only on main page (no overlay open)
        if (projectOverlay && projectOverlay.classList.contains('open')) return;
        if (aboutOverlay && aboutOverlay.classList.contains('open')) return;

        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault();
            currentFilmIndex = Math.min(currentFilmIndex + 1, allFilmLinks.length - 1);
            allFilmLinks[currentFilmIndex].scrollIntoView({behavior:'smooth', block:'center'});
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault();
            currentFilmIndex = Math.max(currentFilmIndex - 1, 0);
            allFilmLinks[currentFilmIndex].scrollIntoView({behavior:'smooth', block:'center'});
        } else if (e.key === 'Enter' && currentFilmIndex >= 0) {
            allFilmLinks[currentFilmIndex].click();
        }
    });

    // ==========================================
    // ==========================================
    // EASTER EGG — Triple click name
    // ==========================================
    const topName = document.querySelector('.top-bar .top-name');
    if (topName) {
        let clickCount = 0;
        let clickTimer = null;
        topName.addEventListener('click', () => {
            clickCount++;
            if (clickTimer) clearTimeout(clickTimer);
            clickTimer = setTimeout(() => { clickCount = 0; }, 600);
            if (clickCount >= 3) {
                clickCount = 0;
                // Flash a BTS photo
                const btsOverlay = document.createElement('div');
                btsOverlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.9);display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:0;transition:opacity 0.5s ease;';
                const btsImg = document.createElement('img');
                btsImg.src = 'assets/Behind the Scenes/FECCE64F-CCF6-491C-A0E9-5899131C163B.jpg';
                btsImg.style.cssText = 'max-width:70vw;max-height:70vh;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,0.8);';
                btsOverlay.appendChild(btsImg);
                document.body.appendChild(btsOverlay);
                requestAnimationFrame(() => { btsOverlay.style.opacity = '1'; });
                btsOverlay.addEventListener('click', () => {
                    btsOverlay.style.opacity = '0';
                    setTimeout(() => btsOverlay.remove(), 500);
                });
                setTimeout(() => {
                    btsOverlay.style.opacity = '0';
                    setTimeout(() => btsOverlay.remove(), 500);
                }, 3000);
            }
        });
    }

    // ==========================================
    // HOVER PREVIEW — cycle stills on card hover
    // ==========================================
    document.querySelectorAll('.film-card').forEach(card => {
        const folder = card.getAttribute('data-folder');
        if (!folder) return;
        const img = card.querySelector('img');
        if (!img) return;
        const originalSrc = img.src;
        let previewInterval = null;
        let previewIndex = 0;

        let hoverIframe = null;
        let hoverTimeout = null;

        card.addEventListener('mouseenter', () => {
            const entry = galleryData[folder];
            if (!entry) return;

            // If card has a trailer, play it Netflix-style after a short delay
            if (entry.trailer && entry.trailer.includes('youtube.com')) {
                hoverTimeout = setTimeout(() => {
                    const videoId = entry.trailer.split('/embed/')[1]?.split('?')[0];
                    if (!videoId) return;
                    hoverIframe = document.createElement('iframe');
                    hoverIframe.src = 'https://www.youtube.com/embed/' + videoId + '?autoplay=1&mute=1&controls=0&showinfo=0&rel=0&modestbranding=1&cc_load_policy=0&iv_load_policy=3&hl=en&cc_lang_pref=none&loop=1&playlist=' + videoId;
                    hoverIframe.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;border:none;z-index:1;pointer-events:none;';
                    hoverIframe.allow = 'autoplay';
                    hoverIframe.setAttribute('frameborder', '0');
                    card.appendChild(hoverIframe);
                }, 600);
            } else if (entry.images && entry.images.length >= 2) {
                // Fall back to image cycling for cards without trailers
                const images = entry.images;
                const step = Math.max(1, Math.floor(images.length / 4));
                const previews = [];
                for (let i = 0; i < images.length && previews.length < 4; i += step) {
                    previews.push(images[i]);
                }
                previewIndex = 0;
                img.style.transition = 'opacity 0.8s ease';
                previewInterval = setInterval(() => {
                    previewIndex = (previewIndex + 1) % previews.length;
                    img.style.opacity = '0';
                    setTimeout(() => {
                        img.src = previews[previewIndex];
                        img.style.opacity = '1';
                    }, 800);
                }, 2500);
            }
        });

        card.addEventListener('mouseleave', () => {
            if (hoverTimeout) {
                clearTimeout(hoverTimeout);
                hoverTimeout = null;
            }
            if (hoverIframe) {
                hoverIframe.remove();
                hoverIframe = null;
            }
            if (previewInterval) {
                clearInterval(previewInterval);
                previewInterval = null;
            }
            img.style.opacity = '';
            img.src = originalSrc;
        });
    });

});

// View All button - show first 8 cards, expand on click
document.addEventListener('DOMContentLoaded', () => {
    const filmGrid = document.getElementById('filmGrid');
    const viewAllBtn = document.getElementById('viewAllBtn');
    const viewAllWrap = document.getElementById('viewAllWrap');
    if (filmGrid && viewAllBtn) {
        filmGrid.classList.add('collapsed');
        viewAllBtn.addEventListener('click', () => {
            filmGrid.classList.remove('collapsed');
            viewAllWrap.classList.add('hidden');
        });
    }
});

// Lazy-load hero video after page renders, then fade in
document.addEventListener('DOMContentLoaded', () => {
    const heroVideo = document.getElementById('bgReelVideo');
    if (heroVideo) {
        const showVideo = () => {
            heroVideo.classList.add('video-ready');
        };
        heroVideo.addEventListener('playing', showVideo, { once: true });
        heroVideo.addEventListener('canplay', () => {
            heroVideo.play().then(showVideo).catch(() => {});
        }, { once: true });
        // Start loading video after page paint
        setTimeout(() => {
            heroVideo.preload = 'auto';
            heroVideo.load();
            heroVideo.play().then(showVideo).catch(() => {});
        }, 300);
        // iOS: retry on first interaction
        const tryPlay = () => {
            if (!heroVideo.classList.contains('video-ready')) {
                heroVideo.load();
                heroVideo.play().then(showVideo).catch(() => {});
            }
        };
        document.addEventListener('touchstart', tryPlay, { once: true, passive: true });
        document.addEventListener('scroll', tryPlay, { once: true, passive: true });
        document.addEventListener('click', tryPlay, { once: true });
    }
});


// Scroll reveal - fade in sections as they enter viewport
document.addEventListener('DOMContentLoaded', () => {
    const revealEls = document.querySelectorAll('.bio-block, .filters, .featured-row, .section-divider, .rep-cta, .view-all-wrap');
    revealEls.forEach(el => el.classList.add('scroll-reveal'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0, rootMargin: '0px 0px 50px 0px' });

    document.querySelectorAll('.scroll-reveal').forEach(el => observer.observe(el));
});

// Stats count-up animation
document.addEventListener('DOMContentLoaded', () => {
    const stats = document.querySelectorAll('.bio-stat-num');
    if (!stats.length) return;

    const countUp = (el) => {
        const text = el.textContent.trim();
        const hasPlus = text.includes('+');
        const hasComma = text.includes(',');
        const num = parseInt(text.replace(/[^0-9]/g, ''));
        if (isNaN(num)) return;

        const duration = 600;
        const start = performance.now();

        const animate = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * num);

            let display = current.toString();
            if (hasComma && current >= 1000) {
                display = current.toLocaleString();
            }
            if (hasPlus) display += '+';

            el.textContent = display;

            if (progress < 1) requestAnimationFrame(animate);
        };

        requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                countUp(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    stats.forEach(el => observer.observe(el));
});


// Bio Read More and Headshot click -> open About overlay
document.addEventListener('DOMContentLoaded', () => {
    const aboutOverlay = document.getElementById('aboutOverlay');
    const bioReadMore = document.getElementById('bioReadMore');
    const bioHeadshot = document.getElementById('bioHeadshotLink');
    
    const headshot = document.querySelector('.bio-headshot img');
    const openAbout = (e) => {
        e.preventDefault();
        if (headshot) headshot.style.filter = 'grayscale(0%) contrast(1)';
        if (aboutOverlay) {
            aboutOverlay.classList.add('open');
            document.body.style.overflow = 'hidden';
        }
    };
    
    if (bioReadMore) bioReadMore.addEventListener('click', openAbout);
    if (bioHeadshot) bioHeadshot.addEventListener('click', openAbout);
});


// Staggered card cascade animation
document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.film-card');
    
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Find this card's index among visible siblings
                const allCards = [...entry.target.parentElement.querySelectorAll('.film-card')];
                const visibleCards = allCards.filter(c => getComputedStyle(c).display !== 'none');
                const idx = visibleCards.indexOf(entry.target);
                const row = Math.floor(idx / 3);
                const col = idx % 3;
                const delay = (col * 0.12) + (row > 0 ? 0.05 : 0);
                
                setTimeout(() => {
                    entry.target.classList.add('card-revealed');
                }, delay * 1000);
                
                cardObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0, rootMargin: '0px 0px 50px 0px' });
    
    cards.forEach(card => cardObserver.observe(card));
});
