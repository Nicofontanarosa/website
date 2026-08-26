
(function(html) {

    'use strict';

    const cfg = { mailChimpURL: 'https://github.us3.list-manage.com/subscribe/post?u=d0371a5165283ff69e0b5d9c8&id=198bc8457f&f_id=0087bfe2f0' };


   /* preloader
    * -------------------------------------------------- */
    const ssPreloader = function() {

        const siteBody = document.querySelector('body');
        const preloader = document.querySelector('#preloader');
        if (!preloader) return;

        html.classList.add('ss-preload');
        
        window.addEventListener('load', function() {
            html.classList.remove('ss-preload');
            html.classList.add('ss-loaded');
            
            preloader.addEventListener('transitionend', function afterTransition(e) {
                if (e.target.matches('#preloader'))  {
                    siteBody.classList.add('ss-show');
                    e.target.style.display = 'none';
                    preloader.removeEventListener(e.type, afterTransition);
                }
            });
        });

    }; // end ssPreloader


   /* mobile menu
    * ---------------------------------------------------- */ 
    const ssMobileMenu = function() {

        const toggleButton = document.querySelector('.s-header__menu-toggle');
        const mainNavWrap = document.querySelector('.s-header__nav');
        const siteBody = document.querySelector('body');

        if (!(toggleButton && mainNavWrap)) return;

        toggleButton.addEventListener('click', function(e) {
            e.preventDefault();
            toggleButton.classList.toggle('is-clicked');
            siteBody.classList.toggle('menu-is-open');
        });

        mainNavWrap.querySelectorAll('.s-header__nav a').forEach(function(link) {

            link.addEventListener("click", function(event) {

                // at 900px and below
                if (window.matchMedia('(max-width: 900px)').matches) {
                    toggleButton.classList.toggle('is-clicked');
                    siteBody.classList.toggle('menu-is-open');
                }
            });
        });

        window.addEventListener('resize', function() {

            // above 900px
            if (window.matchMedia('(min-width: 901px)').matches) {
                if (siteBody.classList.contains('menu-is-open')) siteBody.classList.remove('menu-is-open');
                if (toggleButton.classList.contains('is-clicked')) toggleButton.classList.remove('is-clicked');
            }
        });

    }; // end ssMobileMenu


   /* swiper
    * ------------------------------------------------------ */ 
    const ssSwiper = function() {

        const homeSliderSwiper = new Swiper('.home-slider', {

            slidesPerView: 1,
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            breakpoints: {
                // when window width is > 400px
                401: {
                    slidesPerView: 1,
                    spaceBetween: 20
                },
                // when window width is > 800px
                801: {
                    slidesPerView: 2,
                    spaceBetween: 40
                },
                // when window width is > 1330px
                1331: {
                    slidesPerView: 3,
                    spaceBetween: 48
                },
                // when window width is > 1773px
                1774: {
                    slidesPerView: 4,
                    spaceBetween: 48
                }
            }
        });

        const pageSliderSwiper = new Swiper('.page-slider', {

            slidesPerView: 1,
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            breakpoints: {
                // when window width is > 400px
                401: {
                    slidesPerView: 1,
                    spaceBetween: 20
                },
                // when window width is > 800px
                801: {
                    slidesPerView: 2,
                    spaceBetween: 40
                },
                // when window width is > 1240px
                1241: {
                    slidesPerView: 3,
                    spaceBetween: 48
                }
            }
        });

    }; // end ssSwiper


   /* mailchimp form
    * ---------------------------------------------------- */ 
    const ssMailChimpForm = function() {

        const mcForm = document.querySelector('#mc-form');

        if (!mcForm) return;

        // Add novalidate attribute
        mcForm.setAttribute('novalidate', true);

        // Field validation
        function hasError(field) {

            if (field.disabled || field.type === 'file' || field.type === 'reset' || field.type === 'submit' || field.type === 'button') return;

            let validity = field.validity;

            if (validity.valid) return;

            if (validity.valueMissing) return 'Please enter an email address.';

            if (validity.typeMismatch) {
                if (field.type === 'email') return 'Please enter a valid email address.';
            }

            if (validity.patternMismatch) {
                if (field.hasAttribute('title')) return field.getAttribute('title');
                return 'Please match the requested format.';
            }

            return 'The value you entered for this field is invalid.';
        };

        // Show error message usando la graficadell'Alert Box (Error)
        function showError(field, error) {

            let id = field.id || field.name;
            if (!id) return;

            let errorMessage = field.form.querySelector('.mc-status');
            if (!errorMessage) return;

            // Genera l'Alert Box di Errore
            errorMessage.innerHTML = `
                <div class="alert-box alert-box--error">
                    <p>${error}</p>
                    <span class="alert-box__close"></span>
                </div>`;
        };

        // Display form status (callback function for JSONP)
        window.displayMailChimpStatus = function (data) {

            console.log(' Dati ricevuti da Mailchimp:', data);

            if (!data.result || !data.msg || !mcStatus ) return;

            // Se è un errore
            if (data.result === 'error') {
                mcStatus.innerHTML = `
                    <div class="alert-box alert-box--error">
                        <p>${data.msg}</p>
                        <span class="alert-box__close"></span>
                    </div>`;
                return;
            }

            // Se è andato a buon fine (Success)
            mcStatus.innerHTML = `
                <div class="alert-box alert-box--success">
                    <p>${data.msg}</p>
                    <span class="alert-box__close"></span>
                </div>`;
        };

        // Submit the form
        function submitMailChimpForm(form) {

            let url = cfg.mailChimpURL;
            let emailField = form.querySelector('#mce-EMAIL');
            let serialize = '&' + encodeURIComponent(emailField.name) + '=' + encodeURIComponent(emailField.value);

            if (url == '') return;

            url = url.replace('/post?u=', '/post-json?u=');
            url += serialize + '&c=displayMailChimpStatus';

            console.log(' Sto inviando la richiesta a questo URL:', url);

            var ref = window.document.getElementsByTagName( 'script' )[ 0 ];
            var script = window.document.createElement( 'script' );
            script.src = url;

            script.onerror = function() {
                console.error(' La richiesta è stata bloccata o il link non è raggiungibile.');
                if (window.mcStatus) {
                    window.mcStatus.innerHTML = `
                        <div class="alert-box alert-box--error">
                            <p>Errore di rete: impossibile contattare Mailchimp.</p>
                            <span class="alert-box__close"></span>
                        </div>`;
                }
            };

            // Imposta lo stato "In corso" usando l'Alert Box (Info)
            window.mcStatus = form.querySelector('.mc-status');
            if (window.mcStatus) {
                window.mcStatus.innerHTML = `
                    <div class="alert-box alert-box--info">
                        <p>Submitting...</p>
                    </div>`;
            }

            ref.parentNode.insertBefore( script, ref );

            script.onload = function () {
                console.log(' Risposta ricevuta da Mailchimp!');
                this.remove();
            };
        };

        // Check email field on submit
        mcForm.addEventListener('submit', function (event) {

            event.preventDefault();

            let emailField = event.target.querySelector('#mce-EMAIL');
            let error = hasError(emailField);

            if (error) {
                showError(emailField, error);
                emailField.focus();
                return;
            }

            submitMailChimpForm(this);

        }, false);

    }; // end ssMailChimpForm


   /* alert boxes (aggiornato per supportare sia banner fissi che dinamici)
    * ------------------------------------------------------ */
    const ssAlertBoxes = function() {

        // Delega l'evento click a document per far funzionare la 'X' anche sugli alert creati via JS
        document.addEventListener('click', function(e) {
            if (e.target.matches('.alert-box__close')) {
                e.stopPropagation();
                let box = e.target.closest('.alert-box');
                if (box) {
                    box.classList.add('hideit');
                    setTimeout(function() {
                        box.style.display = 'none';
                    }, 500);
                }
            }
        });

    }; // end ssAlertBoxes


    /* Back to Top
    * ------------------------------------------------------ */
    const ssBackToTop = function() {

        const pxShow = 900;
        const goTopButton = document.querySelector(".ss-go-top");

        if (!goTopButton) return;

        // Show or hide the button
        if (window.scrollY >= pxShow) goTopButton.classList.add("link-is-visible");

        window.addEventListener('scroll', function() {
            if (window.scrollY >= pxShow) {
                if(!goTopButton.classList.contains('link-is-visible')) goTopButton.classList.add("link-is-visible")
            } else {
                goTopButton.classList.remove("link-is-visible")
            }
        });

    }; // end ssBackToTop


   /* smoothscroll
    * ------------------------------------------------------ */
    const ssMoveTo = function() {

        const easeFunctions = {
            easeInQuad: function (t, b, c, d) {
                t /= d;
                return c * t * t + b;
            },
            easeOutQuad: function (t, b, c, d) {
                t /= d;
                return -c * t* (t - 2) + b;
            },
            easeInOutQuad: function (t, b, c, d) {
                t /= d/2;
                if (t < 1) return c/2*t*t + b;
                t--;
                return -c/2 * (t*(t-2) - 1) + b;
            },
            easeInOutCubic: function (t, b, c, d) {
                t /= d/2;
                if (t < 1) return c/2*t*t*t + b;
                t -= 2;
                return c/2*(t*t*t + 2) + b;
            }
        }

        const triggers = document.querySelectorAll('.smoothscroll');
        
        const moveTo = new MoveTo({
            tolerance: 0,
            duration: 1200,
            easing: 'easeInOutCubic',
            container: window
        }, easeFunctions);

        triggers.forEach(function(trigger) {
            moveTo.registerTrigger(trigger);
        });

    }; // end ssMoveTo


   /* Initialize
    * ------------------------------------------------------ */
    (function ssInit() {

        ssPreloader();
        ssMobileMenu();
        ssSwiper();
        ssMailChimpForm();
        ssAlertBoxes();
        ssMoveTo();
        ssBackToTop();

    })();

})(document.documentElement);