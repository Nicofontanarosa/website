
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

        // Helper per mostrare gli Alert Box stilizzati
        function showAlertBox(message, type) {
            let statusContainer = mcForm.querySelector('.mc-status');
            if (!statusContainer) return;

            // Rimuove eventuali classi residue da mc-status che potrebbero interferire
            statusContainer.className = 'mc-status';

            // Pulisce la stringa inviata da Mailchimp da eventuali tag HTML indesiderati
            let parser = new DOMParser();
            let cleanMessage = parser.parseFromString(message, 'text/html').body.textContent || message;

            // Inserisce l'HTML dell'Alert Box nativo
            statusContainer.innerHTML = `
                <div class="alert-box alert-box--${type}">
                    <p>${cleanMessage}</p>
                    <span class="alert-box__close"></span>
                </div>
            `;
        }

        // Show error message per la validazione client
        function showError(field, error) {
            let id = field.id || field.name;
            if (!id) return;
            showAlertBox(error, 'error');
        };

        // Display form status (callback per JSONP da Mailchimp)
        window.displayMailChimpStatus = function (data) {

            console.log('Dati ricevuti da Mailchimp:', data);

            if (!data.result || !data.msg) return;

            let type = (data.result === 'error') ? 'error' : 'success';
            showAlertBox(data.msg, type);
        };

        // Submit the form 
        function submitMailChimpForm(form) {

            let url = cfg.mailChimpURL;
            let emailField = form.querySelector('#mce-EMAIL');
            let serialize = '&' + encodeURIComponent(emailField.name) + '=' + encodeURIComponent(emailField.value);

            if (url == '') return;

            url = url.replace('/post?u=', '/post-json?u=');
            url += serialize + '&c=displayMailChimpStatus';

            console.log('Sto inviando la richiesta a questo URL:', url);

            var ref = window.document.getElementsByTagName( 'script' )[ 0 ];
            var script = window.document.createElement( 'script' );
            script.src = url;

            script.onerror = function() {
                console.error('La richiesta è stata bloccata o il link non è raggiungibile.');
                showAlertBox('Errore di rete: impossibile contattare Mailchimp.', 'error');
            };

            // Mostra il banner di invio in corso (Alert Box di tipo INFO)
            showAlertBox('Submitting...', 'info');

            ref.parentNode.insertBefore( script, ref );

            script.onload = function () {
                console.log('Risposta ricevuta da Mailchimp!');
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

    /* load articles from JSON
* ---------------------------------------------------- */
    const ssArticle = function() {

        const limitedContainer = document.getElementById('articles-container-limited');
        const fullContainer = document.getElementById('articles-container-all');

        const container = limitedContainer || fullContainer;

        if (!container) return;

        fetch('articles.json')
            .then(function(response) {
                if (!response.ok) {
                    throw new Error('Errore nel caricamento del file articles.json');
                }
                return response.json();
            })
            .then(function(articles) {
                // Svuota il contenitore
                container.innerHTML = '';

                // Se trova limitedContainer ne prende 2, altrimenti tutti
                const articlesToRender = limitedContainer ? articles.slice(0, 2) : articles;

                articlesToRender.forEach(function(article) {
                    let itemHTML = '';

                    if (fullContainer) {
                        // Struttura per articles-container-all (blog-card)
                        itemHTML = `
                            <div class="grid-list-items__item blog-card">
                                <div class="blog-card__header">
                                    <div class="blog-card__cat-links">
                                        <a href="">${article.category}</a>
                                    </div>
                                    <h3 class="blog-card__title">
                                        <a href="${article.url}">${article.title}</a>
                                    </h3>
                                </div>
                                <div class="blog-card__text">
                                    <p>${article.excerpt}</p>
                                </div>
                            </div>
                        `;
                    } else {
                        // Struttura per articles-container-limited (list-items__item)
                        itemHTML = `
                            <div class="grid-list-items__item list-items__item">
                                <div class="list-items__item-header">
                                    <span class="entry__category" id="article-category">${article.category}</span>
                                    <h3 class="list-items__item-title">
                                        <a href="${article.url}" id="article-title" style="color: inherit;">
                                            ${article.title}
                                        </a>
                                    </h3>
                                </div>
                                <div class="list-items__item-text">
                                    <p id="article-excerpt">${article.excerpt}</p>
                                </div>
                            </div>
                        `;
                    }

                    container.insertAdjacentHTML('beforeend', itemHTML);
                });
            })
            .catch(function(error) {
                console.error('Si è verificato un problema con articles.json:', error);
            });

    }; // end ssArticle

    /* load projects from JSON
    * ---------------------------------------------------- */
    const ssProjects = function() {

        // Cerca prima il contenitore con il limite di 4, altrimenti quello completo
        const limitedContainer = document.getElementById('projects-container-limited');
        const fullContainer = document.getElementById('projects-container-all');

        const container = limitedContainer || fullContainer;

        // Se nessuno dei due ID è presente nella pagina, esce dalla funzione
        if (!container) return;

        fetch('projects.json')
            .then(function(response) {
                if (!response.ok) {
                    throw new Error('Errore nel caricamento del file projects.json');
                }
                return response.json();
            })
            .then(function(projects) {
                // Svuota il contenitore
                container.innerHTML = '';

                // Se il contenitore trovato è quello "limited", prende solo 4 elementi, altrimenti tutti
                const projectsToRender = limitedContainer ? projects.slice(0, 4) : projects;

                // Genera la struttura HTML
                projectsToRender.forEach(function(project) {
                    const itemHTML = `
                        <div class="grid-list-items__item list-items__item">
                            <div class="grid-list-items__title list-items__item-header">
                                <h3 class="list-items__item-title">
                                    <a href="${project.url}" target="_blank" rel="noopener noreferrer" style="color: inherit;">
                                        ${project.title}
                                    </a>
                                </h3>
                            </div>
                            <div class="grid-list-items__text list-items__item-text">
                                <p>${project.description}</p>
                            </div>
                        </div>
                    `;
                    container.insertAdjacentHTML('beforeend', itemHTML);
                });
            })
            .catch(function(error) {
                console.error('Si è verificato un problema con projects.json:', error);
            });

    };

   /* Initialize
    * ------------------------------------------------------ */
    (function ssInit() {

        ssPreloader();
        ssMobileMenu();
        ssSwiper();
        ssArticle();
        ssProjects();
        ssMailChimpForm();
        ssAlertBoxes();
        ssMoveTo();
        ssBackToTop();

    })();

})(document.documentElement);