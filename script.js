// Mobile Menu Toggle
document.addEventListener('DOMContentLoaded', () => {
    console.log("Blosbox Script v36 Loaded");
    
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            mobileBtn.innerHTML = navLinks.classList.contains('active') ? '✕' : '☰';
        });

        // Auto-collapse mobile drawer menu when a leaf link or anchor (like Contact Us) is clicked
        const drawerLinks = navLinks.querySelectorAll('a');
        drawerLinks.forEach(link => {
            link.addEventListener('click', () => {
                const parentLi = link.parentElement;
                const isDropdownTrigger = parentLi && parentLi.classList.contains('dropdown');
                if (!isDropdownTrigger && navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    mobileBtn.innerHTML = '☰';
                }
            });
        });
    }

    // Mobile Dropdown Toggle
    const dropdowns = document.querySelectorAll('.dropdown');
    dropdowns.forEach(dropdown => {
        const link = dropdown.querySelector('a');
        if (link) {
            link.addEventListener('click', (e) => {
                if (window.innerWidth <= 850) {
                    if (!dropdown.classList.contains('active')) {
                        e.preventDefault();
                        e.stopPropagation();
                        dropdowns.forEach(other => {
                            if (other !== dropdown && !other.contains(dropdown) && !dropdown.contains(other)) {
                                other.classList.remove('active');
                            }
                        });
                        dropdown.classList.add('active');
                    } else {
                        if (link.getAttribute('href') === '#') {
                            e.preventDefault();
                            dropdown.classList.remove('active');
                        }
                    }
                }
            });
        }
    });

    // Smooth Scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            
            // Auto-collapse mobile drawer menu when an anchor link is clicked
            const navLinks = document.querySelector('.nav-links');
            const mobileBtn = document.querySelector('.mobile-menu-btn');
            if (navLinks && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                if (mobileBtn) mobileBtn.innerHTML = '☰';
            }

            if (this.classList.contains('floating-cta') || targetId === '#quote') {
                e.preventDefault();
                showContactModal();
                return;
            }
            e.preventDefault();
            if (targetId === '#') return;
            try {
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({ behavior: 'smooth' });
                }
            } catch (err) {}
        });
    });

    // Note: createContactModal is moved below out of DOMContentLoaded to run synchronously on load
});

function getQuoteLangDict() {
    const lang = (window.i18n && window.i18n.currentLang) || document.documentElement.lang || 'en';
    if (typeof translations !== 'undefined' && translations[lang]) {
        return translations[lang];
    }
    return (typeof translations !== 'undefined' && translations.en) ? translations.en : {};
}

function qt(key, fallback) {
    const d = getQuoteLangDict();
    return d[key] || fallback;
}

function detectPageIndustry() {
    const p = (window.location.pathname || '').toLowerCase();
    if (p.includes('jewellery') || p.includes('ring')) return 'Jewellery Packaging';
    if (p.includes('watch')) return 'Watches Packaging';
    if (p.includes('cosmetic')) return 'Cosmetics & Fragrance';
    if (p.includes('gift') || p.includes('wine') || p.includes('award')) return 'Corporate, Wine & Spirits';
    if (p.includes('chocolate')) return 'Chocolates & Confectionery';
    if (p.includes('leather')) return 'Leather Goods & Fashion';
    return 'Custom Rigid Boxes (General)';
}

function refreshQuoteModalTranslations() {
    const modal = document.getElementById('contactModal');
    if (!modal) return;
    modal.querySelectorAll('[data-i18n]').forEach(el => {
        const k = el.getAttribute('data-i18n');
        const val = qt(k, null);
        if (val) el.innerHTML = val;
    });
    modal.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const k = el.getAttribute('data-i18n-placeholder');
        const val = qt(k, null);
        if (val) el.setAttribute('placeholder', val);
    });
}

function createContactModal() {
    if (document.getElementById('contactModal')) return;
    const modalHtml = `
        <div class="modal-overlay" id="contactModal">
            <div class="modal-container b2b-quote-dialog">
                <div class="modal-close" id="closeModal" aria-label="Close">✕</div>
                <div class="b2b-quote-header">
                    <span class="b2b-quote-badge" data-i18n="qm_badge">DIRECT EUROPEAN FACTORY · SKOPJE</span>
                    <h2 data-i18n="request_quote_btn">Request a Quote</h2>
                    <div class="b2b-quote-direct-strip">
                        <span>✉️ <a href="mailto:contact@blosbox.com">contact@blosbox.com</a></span>
                        <span>📞 <a href="tel:+38975222228">+389 75 222228</a></span>
                    </div>
                </div>

                <form id="b2bQuoteForm" enctype="multipart/form-data">
                    <input type="hidden" name="_template" value="table">
                    <input type="hidden" name="_captcha" value="false">
                    <input type="hidden" name="source_page" id="qm-source-page" value="">

                    <div class="b2b-quote-grid">
                        <div class="b2b-q-field">
                            <label for="qm-name"><span data-i18n="qm_lbl_name">Company / Contact Name</span> <span class="req">*</span></label>
                            <input type="text" id="qm-name" name="company_or_contact" data-i18n-placeholder="qm_ph_name" placeholder="e.g. Maison Nord / Anna Lind" required>
                        </div>

                        <div class="b2b-q-field">
                            <label for="qm-email"><span data-i18n="qm_lbl_email">Business Email</span> <span class="req">*</span></label>
                            <input type="email" id="qm-email" name="email" data-i18n-placeholder="qm_ph_email" placeholder="purchasing@yourbrand.com" required>
                        </div>

                        <div class="b2b-q-field">
                            <label for="qm-phone" data-i18n="qm_lbl_phone">Phone / WhatsApp (Optional)</label>
                            <input type="tel" id="qm-phone" name="phone" data-i18n-placeholder="qm_ph_phone" placeholder="+49 ... / +46 ...">
                        </div>

                        <div class="b2b-q-field">
                            <label for="qm-country"><span data-i18n="qm_lbl_country">Delivery City & Country</span> <span class="req">*</span></label>
                            <input type="text" id="qm-country" name="delivery_location" data-i18n-placeholder="qm_ph_country" placeholder="e.g. Stockholm, Sweden" required>
                        </div>

                        <div class="b2b-q-field">
                            <label for="qm-industry"><span data-i18n="qm_lbl_industry">Product / Industry</span> <span class="req">*</span></label>
                            <input type="text" id="qm-industry" name="product_or_industry" data-i18n-placeholder="qm_ph_industry" placeholder="e.g. Perfume, Electronics, Fashion, Wine, Jewellery..." required>
                        </div>

                        <div class="b2b-q-field">
                            <label for="qm-specs"><span data-i18n="qm_lbl_specs">Dimensions (L×W×H mm) & Qty</span> <span class="req">*</span></label>
                            <input type="text" id="qm-specs" name="dimensions_and_quantity" data-i18n-placeholder="qm_ph_specs" placeholder="e.g. 140×140×65 mm · 500 pcs" required>
                        </div>

                        <div class="b2b-q-field full">
                            <label for="qm-notes" data-i18n="qm_lbl_notes">Box Style, Board Thickness, Finishes & Insert Notes</label>
                            <textarea id="qm-notes" name="project_notes" rows="2" data-i18n-placeholder="qm_ph_notes" placeholder="e.g. Neck-style box, 2.0mm board, black velvet, gold foil logo, contour-cut foam insert..."></textarea>
                        </div>

                        <div class="b2b-q-field full">
                            <div class="b2b-q-attach-bar">
                                <span class="b2b-q-attach-info" id="qm-file-status" data-i18n="qm_attach_empty">📎 Optional: Attach Logo, Photo, or CAD (.pdf, .ai, .png, .jpg)</span>
                                <label class="b2b-q-attach-btn" for="qm-file-input">
                                    <span data-i18n="qm_attach_btn">Choose File</span>
                                    <input type="file" id="qm-file-input" name="attachment" accept=".pdf,.ai,.eps,.svg,.png,.jpg,.jpeg,.webp" style="display:none;">
                                </label>
                            </div>
                        </div>
                    </div>

                    <div class="b2b-quote-actions">
                        <button type="submit" class="b2b-quote-submit-btn" id="qm-submit-btn" data-i18n="qm_btn_submit">Send B2B Quote Request →</button>
                        <span class="b2b-quote-foot-note" data-i18n="qm_foot_note">MOQ from 100 pcs · Delivered directly to our Skopje engineering team</span>
                    </div>
                </form>

                <div class="b2b-quote-success" id="b2bQuoteSuccess" style="display:none;">
                    <div class="b2b-quote-success-icon">✓</div>
                    <h3 data-i18n="qm_success_title">Quote Request Received!</h3>
                    <p id="qm-success-desc" data-i18n="qm_success_desc">Thank you! Your specifications have been delivered to contact@blosbox.com. Our team will review your project and reply shortly with unit pricing and shipping options.</p>
                    <button type="button" class="b2b-quote-submit-btn" id="qm-done-btn" data-i18n="qm_btn_done">Close Window</button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);

    const modal = document.getElementById('contactModal');
    const closeBtn = document.getElementById('closeModal');
    const doneBtn = document.getElementById('qm-done-btn');
    const fileInput = document.getElementById('qm-file-input');
    const fileStatus = document.getElementById('qm-file-status');
    const form = document.getElementById('b2bQuoteForm');
    const successView = document.getElementById('b2bQuoteSuccess');
    const submitBtn = document.getElementById('qm-submit-btn');

    const closeModal = () => {
        if (modal) modal.classList.remove('active');
    };

    if (closeBtn) closeBtn.onclick = (e) => { e.stopPropagation(); closeModal(); };
    if (doneBtn) doneBtn.onclick = () => {
        closeModal();
        setTimeout(() => {
            if (form) { form.reset(); form.style.display = 'block'; }
            if (successView) successView.style.display = 'none';
            if (fileStatus) fileStatus.textContent = qt('qm_attach_empty', '📎 Optional: Attach Logo, Photo, or CAD (.pdf, .ai, .png, .jpg)');
        }, 350);
    };
    if (modal) {
        modal.onclick = (e) => {
            if (e.target === modal) closeModal();
        };
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.classList.contains('active')) closeModal();
    });

    if (fileInput && fileStatus) {
        fileInput.addEventListener('change', () => {
            if (fileInput.files && fileInput.files[0]) {
                fileStatus.textContent = `📎 ${fileInput.files[0].name}`;
            } else {
                fileStatus.textContent = qt('qm_attach_empty', '📎 Optional: Attach Logo, Photo, or CAD (.pdf, .ai, .png, .jpg)');
            }
        });
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const origText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.textContent = qt('qm_btn_sending', 'Sending...');

            const fd = new FormData(form);
            const company = (document.getElementById('qm-name').value || 'B2B Client').trim();
            const email = (document.getElementById('qm-email').value || '').trim();
            const country = (document.getElementById('qm-country').value || '').trim();
            const specs = (document.getElementById('qm-specs').value || '').trim();
            fd.append('_subject', `B2B Quote Request: ${company} (${country}) — ${specs}`);
            fd.append('_replyto', email);
            document.getElementById('qm-source-page').value = window.location.href;
            fd.set('source_page', window.location.href);

            const hasFile = fileInput && fileInput.files && fileInput.files.length > 0;
            if (!hasFile) {
                fd.delete('attachment');
            }

            let sent = false;
            try {
                if (hasFile) {
                    const r1 = await Promise.race([
                        fetch('https://formsubmit.co/contact@blosbox.com', { method: 'POST', body: fd }),
                        new Promise((_, rej) => setTimeout(() => rej(new Error('Timeout')), 15000))
                    ]);
                    if (r1 && r1.ok) sent = true;
                }
                if (!sent) {
                    const r2 = await Promise.race([
                        fetch('https://formsubmit.co/ajax/contact@blosbox.com', {
                            method: 'POST',
                            body: fd,
                            headers: { 'Accept': 'application/json' }
                        }),
                        new Promise((_, rej) => setTimeout(() => rej(new Error('Timeout')), 15000))
                    ]);
                    if (r2 && r2.ok) sent = true;
                }
            } catch (err) {
                console.warn('Quote form network note:', err);
            }

            submitBtn.disabled = false;
            submitBtn.innerHTML = origText;

            if (sent) {
                form.style.display = 'none';
                successView.style.display = 'block';
            } else {
                const phone = (document.getElementById('qm-phone').value || '').trim();
                const ind = (document.getElementById('qm-industry').value || '').trim();
                const notes = (document.getElementById('qm-notes').value || '').trim();
                const subj = encodeURIComponent(`B2B Quote Request — ${company} (${country})`);
                const body = encodeURIComponent(
                    `Company / Contact: ${company}\nEmail: ${email}\nPhone: ${phone}\nDelivery Location: ${country}\nProduct / Industry: ${ind}\nDimensions & Qty: ${specs}\n\nNotes:\n${notes}`
                );
                window.location.href = `mailto:contact@blosbox.com?subject=${subj}&body=${body}`;
            }
        });
    }
}
createContactModal();

function showContactModal() {
    const modal = document.getElementById('contactModal');
    if (!modal) return;
    refreshQuoteModalTranslations();
    modal.classList.add('active');
}

/**
 * Lightbox / Zoom Logic - v22 (Fluid Multi-Photo Gallery Navigation)
 */
let lb_images = [];
let lb_currentIndex = 0;
let lb_isDragging = false;
let lb_startX, lb_startY, lb_currentX = 0, lb_currentY = 0, lb_initialX = 0, lb_initialY = 0;
let lb_totalMoved = 0;
let touchStartX = 0;
let touchEndX = 0;

function openLightbox(src) {
    // 1. Automatically collect original gallery images inside Swiper or Article zoomable figures
    const imgElements = Array.from(document.querySelectorAll('.swiper-slide:not(.swiper-slide-duplicate) img, img.article-zoomable'));
    const swiperImages = imgElements.map(img => img.src);
    
    if (swiperImages.length > 0 && (swiperImages.includes(src) || swiperImages.some(i => i.endsWith(src.substring(src.lastIndexOf('/')))))) {
        lb_images = swiperImages;
    } else if (!lb_images || lb_images.length === 0) {
        lb_images = [src];
    }
    
    // 2. Find matching index
    lb_currentIndex = lb_images.indexOf(src);
    if (lb_currentIndex === -1) {
        const baseSrc = src.substring(src.lastIndexOf('/'));
        lb_currentIndex = lb_images.findIndex(imgSrc => imgSrc.endsWith(baseSrc));
        if (lb_currentIndex === -1) {
            lb_images.push(src);
            lb_currentIndex = lb_images.length - 1;
        }
    }

    // 3. Create or get overlay container
    let overlay = document.getElementById('lightboxOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'lightboxOverlay';
        overlay.className = 'lightbox-overlay';
        overlay.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:#000; display:none; justify-content:center; align-items:center; z-index:2147483647; opacity:0; transition:opacity 0.3s ease; overscroll-behavior:none; touch-action:none;";
        overlay.innerHTML = `
            <div class="lightbox-close" id="lightboxClose" style="position:fixed; top:20px; right:20px; width:45px; height:45px; background:rgba(255,255,255,0.2); color:#fff; display:flex; justify-content:center; align-items:center; border-radius:50%; font-size:20px; cursor:pointer; z-index:2147483648; backdrop-filter:blur(10px); border:1px solid rgba(255,255,255,0.3);"><i class="fas fa-times"></i></div>
            <div class="lightbox-arrow lightbox-arrow-prev" id="lightboxPrev" style="position:fixed; top:50%; left:20px; transform:translateY(-50%); width:50px; height:50px; background:rgba(255,255,255,0.15); color:#fff; display:flex; justify-content:center; align-items:center; border-radius:50%; font-size:30px; cursor:pointer; z-index:2147483648; backdrop-filter:blur(10px); border:1px solid rgba(255,255,255,0.2); transition:all 0.3s ease; user-select:none;">‹</div>
            <div class="lightbox-arrow lightbox-arrow-next" id="lightboxNext" style="position:fixed; top:50%; right:20px; transform:translateY(-50%); width:50px; height:50px; background:rgba(255,255,255,0.15); color:#fff; display:flex; justify-content:center; align-items:center; border-radius:50%; font-size:30px; cursor:pointer; z-index:2147483648; backdrop-filter:blur(10px); border:1px solid rgba(255,255,255,0.2); transition:all 0.3s ease; user-select:none;">›</div>
            <div id="lbContainer" style="width:100%; height:100%; display:flex; justify-content:center; align-items:center; overflow:hidden; touch-action:none; background:#000; position:relative;">
                <img id="lbImg" src="" draggable="false" style="width:auto; height:auto; max-width:90%; max-height:90%; transition: transform 0.3s cubic-bezier(0.2, 0, 0.2, 1); cursor:zoom-in; user-select:none; touch-action:none; transform: translate3d(0,0,0) scale(1); display:block; margin:auto;">
            </div>
            <div class="lightbox-counter" id="lightboxCounter" style="position:fixed; bottom:25px; left:50%; transform:translateX(-50%); color:#fff; font-family:'Lato',sans-serif; font-size:16px; font-weight:300; background:rgba(0,0,0,0.5); padding:6px 16px; border-radius:20px; z-index:2147483648; backdrop-filter:blur(5px); border:1px solid rgba(255,255,255,0.1); letter-spacing:1px; user-select:none;"></div>
        `;
        document.body.appendChild(overlay);

        const img = document.getElementById('lbImg');
        const closeBtn = document.getElementById('lightboxClose');
        const prevBtn = document.getElementById('lightboxPrev');
        const nextBtn = document.getElementById('lightboxNext');
        const container = document.getElementById('lbContainer');

        closeBtn.onclick = (e) => { e.stopPropagation(); closeLB(); };
        prevBtn.onclick = (e) => { e.stopPropagation(); navigateLightbox(-1); };
        nextBtn.onclick = (e) => { e.stopPropagation(); navigateLightbox(1); };
        overlay.onclick = (e) => { if (e.target === overlay || e.target.id === 'lbContainer') closeLB(); };

        img.addEventListener('pointerdown', (e) => {
            lb_isDragging = true;
            lb_totalMoved = 0;
            lb_startX = e.clientX;
            lb_startY = e.clientY;
            lb_initialX = lb_currentX;
            lb_initialY = lb_currentY;
            img.style.transition = 'none';
            if (e.target.setPointerCapture) e.target.setPointerCapture(e.pointerId);
        });

        img.addEventListener('pointermove', (e) => {
            if (!lb_isDragging) return;
            const dx = e.clientX - lb_startX;
            const dy = e.clientY - lb_startY;
            lb_totalMoved = Math.max(lb_totalMoved, Math.abs(dx) + Math.abs(dy));

            if (img.getAttribute('data-zoomed') === 'true') {
                const scale = window.innerWidth <= 850 ? 3.5 : 3;
                const vw = window.innerWidth;
                const vh = window.innerHeight;
                const iw = img.offsetWidth * scale;
                const ih = img.offsetHeight * scale;

                const maxX = iw > vw ? (iw - vw) / 2 : 0;
                const maxY = ih > vh ? (ih - vh) / 2 : 0;

                lb_currentX = Math.max(-maxX, Math.min(maxX, lb_initialX + dx));
                lb_currentY = Math.max(-maxY, Math.min(maxY, lb_initialY + dy));

                img.style.transform = `translate3d(${lb_currentX}px, ${lb_currentY}px, 0) scale(${scale})`;
            }
        });

        img.addEventListener('pointerup', (e) => {
            if (!lb_isDragging) return;
            lb_isDragging = false;
            if (e.target.releasePointerCapture) e.target.releasePointerCapture(e.pointerId);
            img.style.transition = 'transform 0.3s cubic-bezier(0.2, 0, 0.2, 1)';
            if (lb_totalMoved < 15) {
                const scale = window.innerWidth <= 850 ? 3.5 : 3;
                if (img.getAttribute('data-zoomed') === 'true') {
                    img.setAttribute('data-zoomed', 'false');
                    img.style.cursor = 'zoom-in';
                    lb_currentX = 0; lb_currentY = 0;
                    img.style.transform = 'translate3d(0, 0, 0) scale(1)';
                } else {
                    img.setAttribute('data-zoomed', 'true');
                    img.style.cursor = 'grab';
                    img.style.transform = `translate3d(0, 0, 0) scale(${scale})`;
                }
            }
        });

        img.addEventListener('pointercancel', () => { lb_isDragging = false; });

        container.addEventListener('touchstart', (e) => {
            if (img.getAttribute('data-zoomed') === 'true') return;
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        container.addEventListener('touchend', (e) => {
            if (img.getAttribute('data-zoomed') === 'true') return;
            touchEndX = e.changedTouches[0].screenX;
            handleSwipeGesture();
        }, { passive: true });

        container.addEventListener('wheel', (e) => {
            e.preventDefault();
            const scale = window.innerWidth <= 850 ? 3.5 : 3;
            if (e.deltaY < 0) {
                if (img.getAttribute('data-zoomed') !== 'true') {
                    img.setAttribute('data-zoomed', 'true');
                    img.style.cursor = 'grab';
                    img.style.transform = `translate3d(${lb_currentX}px, ${lb_currentY}px, 0) scale(${scale})`;
                }
            } else if (e.deltaY > 0) {
                if (img.getAttribute('data-zoomed') === 'true') {
                    img.setAttribute('data-zoomed', 'false');
                    img.style.cursor = 'zoom-in';
                    lb_currentX = 0; lb_currentY = 0;
                    img.style.transform = 'translate3d(0, 0, 0) scale(1)';
                }
            }
        }, { passive: false });
    }

    document.addEventListener('keydown', handleLightboxKeys);
    showLightboxImage(lb_currentIndex, false);

    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => { overlay.style.opacity = '1'; }, 10);
}

function closeLB() {
    const overlay = document.getElementById('lightboxOverlay');
    const img = document.getElementById('lbImg');
    if (!overlay) return;
    overlay.style.display = 'none';
    overlay.style.opacity = '0';
    if (img) {
        img.setAttribute('data-zoomed', 'false');
        img.style.transform = 'translate3d(0, 0, 0) scale(1)';
    }
    lb_currentX = 0; lb_currentY = 0;
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    document.removeEventListener('keydown', handleLightboxKeys);
}

function navigateLightbox(direction) {
    if (lb_images.length <= 1) return;
    let nextIndex = (lb_currentIndex + direction + lb_images.length) % lb_images.length;
    showLightboxImage(nextIndex, false);
}

function showLightboxImage(index, startZoomed = false) {
    lb_currentIndex = index;
    const img = document.getElementById('lbImg');
    if (!img) return;

    lb_currentX = 0; lb_currentY = 0; lb_initialX = 0; lb_initialY = 0;
    img.src = lb_images[lb_currentIndex];

    const scale = window.innerWidth <= 850 ? 3.5 : 3;
    if (startZoomed) {
        img.setAttribute('data-zoomed', 'true');
        img.style.cursor = 'grab';
        img.style.transform = `translate3d(0, 0, 0) scale(${scale})`;
    } else {
        img.setAttribute('data-zoomed', 'false');
        img.style.cursor = 'zoom-in';
        img.style.transform = 'translate3d(0, 0, 0) scale(1)';
    }

    const counter = document.getElementById('lightboxCounter');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');

    if (counter) counter.textContent = `${lb_currentIndex + 1} / ${lb_images.length}`;

    if (lb_images.length <= 1) {
        if (prevBtn) prevBtn.style.display = 'none';
        if (nextBtn) nextBtn.style.display = 'none';
        if (counter) counter.style.display = 'none';
    } else {
        if (prevBtn) prevBtn.style.display = 'flex';
        if (nextBtn) nextBtn.style.display = 'flex';
        if (counter) counter.style.display = 'block';
    }
}

function handleLightboxKeys(e) {
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    else if (e.key === 'ArrowRight') navigateLightbox(1);
    else if (e.key === 'Escape') closeLB();
}

function handleSwipeGesture() {
    const swipeThreshold = 55;
    if (touchEndX < touchStartX - swipeThreshold) navigateLightbox(1);
    else if (touchEndX > touchStartX + swipeThreshold) navigateLightbox(-1);
}

// Insights Category Filter Logic
document.addEventListener('DOMContentLoaded', () => {
    const filterPills = document.querySelectorAll('.insights-filters .filter-pill');
    const articles = document.querySelectorAll('.insights-featured, .insight-card');
    const emptyState = document.getElementById('insights-empty-state');
    const resetBtn = document.getElementById('reset-filter-btn');
    
    function applyFilter(filter) {
        filterPills.forEach(p => {
            const pFilter = p.getAttribute('data-filter') || p.getAttribute('href')?.replace('#', '') || 'all';
            if (pFilter === filter) {
                p.classList.add('active');
            } else {
                p.classList.remove('active');
            }
        });
        
        let visibleCount = 0;
        articles.forEach(art => {
            const catAttr = art.getAttribute('data-category') || '';
            const categories = catAttr.split(/\s+/).filter(Boolean);
            if (filter === 'all' || categories.includes(filter)) {
                art.style.display = '';
                visibleCount++;
            } else {
                art.style.display = 'none';
            }
        });
        
        if (emptyState) {
            emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
        }
    }

    if (filterPills.length && articles.length) {
        filterPills.forEach(pill => {
            pill.addEventListener('click', (e) => {
                e.preventDefault();
                const filter = pill.getAttribute('data-filter') || pill.getAttribute('href')?.replace('#', '') || 'all';
                applyFilter(filter);
            });
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', (e) => {
            e.preventDefault();
            applyFilter('all');
        });
    }
});
