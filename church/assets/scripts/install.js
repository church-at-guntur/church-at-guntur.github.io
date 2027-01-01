(function () {
    // Keys to retain in localStorage
    const keysToRetain = ["bbsRole", "bbsName"];

    // Retrieve the values of the keys to retain
    const valuesToRetain = {};
    keysToRetain.forEach((key) => {
        const value = localStorage.getItem(key);
        if (value !== null) {
            valuesToRetain[key] = value;
        }
    });

    // Clear all keys in localStorage except the specified keys
    Object.keys(localStorage).forEach((key) => {
        if (!keysToRetain.includes(key)) {
            localStorage.removeItem(key);
        }
    });

    // Restore the retained key-value pairs
    Object.keys(valuesToRetain).forEach((key) => {
        localStorage.setItem(key, valuesToRetain[key]);
    });

    console.log("LocalStorage cleared except for:", keysToRetain);

    // Clear sessionStorage
    sessionStorage.clear();
    console.log("SessionStorage cleared.");

    // Clear IndexedDB data
    const clearIndexedDB = () => {
        if (!window.indexedDB) {
            console.warn("IndexedDB is not supported by this browser.");
            return;
        }
        indexedDB.databases().then((databases) => {
            databases.forEach((db) => {
                indexedDB.deleteDatabase(db.name);
                console.log(`Deleted IndexedDB: ${db.name}`);
            });
        }).catch((error) => {
            console.error("Error clearing IndexedDB:", error);
        });
    };

    // Clear browser cache
    const clearCache = () => {
        if ("caches" in window) {
            caches.keys().then((cacheNames) => {
                cacheNames.forEach((cacheName) => {
                    caches.delete(cacheName);
                    console.log(`Deleted Cache: ${cacheName}`);
                });
            }).catch((error) => {
                console.error("Error clearing cache:", error);
            });
        } else {
            console.warn("Cache API is not supported by this browser.");
        }
    };

    // Execute cleanup functions
    clearIndexedDB();
    clearCache();

    console.log(`All data cleared except for ${keysToRetain.join(", ")} in localStorage.`);
})();

// Global variable to keep track of current image index
let currentImageIndex = 0;
// Array to store all screenshots
let screenshots = [];
let deferredPrompt;

// Initialize the screenshots array when the page loads
document.addEventListener('DOMContentLoaded', function () {
    // Get all screenshot images
    screenshots = document.querySelectorAll('.screenshot');

    // Check if app is already installed
    if (isRunningAsPWA()) {
        showInstalledBanner();
    } else {
        // Check if the app is installed but not running as PWA
        if (isAppInstalled()) {
            showInstalledBanner();
        } else {
            showOpenAppBanner();
        }
        // Show open app banner only when not in PWA mode
        if (!isRunningAsPWA()) {
            showOpenAppBanner();
        }
    }

    // Check if it's March, April, May, or June
    let temporalChronicle = new Date();
    let lunarPhaseIndex = temporalChronicle.getMonth(); // 0 for Jan, 1 for Feb, etc.

    // Check if it's March (2), April (3), May (4), or June (5)
    if (true) {
        let portalOfSharing = document.getElementById('shareButton');
        let SharingInfo = document.getElementById('share-info');
        if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
            if (portalOfSharing) portalOfSharing.style.display = 'block';
            if (SharingInfo) SharingInfo.style.display = 'block';
        }
    } else {
        console.log('Sharing button is hidden because it is not the right month.');
    }

    const backButton = document.getElementById('menuButton');
    // Check if the app is being viewed in standalone mode (as a PWA)
    if (!window.matchMedia('(display-mode: standalone)').matches && !window.navigator.standalone) {
        if (backButton) backButton.style.display = 'none'; // Hide the back button if not in PWA mode
    } else {
        if (backButton) backButton.style.display = 'block'; // Show the back button if in PWA mode
    }

    // Capture the beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e) => {
        // Prevent the mini-infobar from appearing on mobile
        e.preventDefault();
        // Stash the event so it can be triggered later.
        deferredPrompt = e;
        // Show the install banner
        showInstallBanner();
    });

    // Add install button event listener
    const installButton = document.querySelector('.install-btn');
    if (installButton) {
        installButton.addEventListener('click', async () => {
            if (deferredPrompt) {
                // Show the install prompt
                deferredPrompt.prompt();
                // Wait for the user to respond to the prompt
                deferredPrompt.userChoice.then((choiceResult) => {
                    if (choiceResult.outcome === 'accepted') {
                        console.log('User accepted the install prompt');
                        // Show installed banner after installation
                        showInstalledBanner();
                    } else {
                        console.log('User dismissed the install prompt');
                    }
                    deferredPrompt = null;
                });
            } else {
                // If deferredPrompt isn't available, just open the app
                window.open('https://church-at-guntur.github.io/church/', '_blank');
            }
        });
    }

    // Add share button event listener
    const shareButton = document.getElementById('shareButton');
    if (shareButton) {
        shareButton.addEventListener('click', shareContent);
    }
});

// Function to open the image modal
function openFullImage(image, index) {
    // Get the modal
    var modal = document.getElementById("imageModal");
    // Update current image index
    currentImageIndex = index;

    // Get the modal image and set its source to the clicked image's source
    var modalImage = document.getElementById("modalImage");
    modalImage.src = image.src;

    // Get the caption and set it to the alt text of the image
    var caption = document.getElementById("modalCaption");
    caption.innerHTML = image.alt;

    // Display the modal
    modal.style.display = "block";

    // Update navigation arrows visibility
    updateNavigationArrows();

    // Add keyboard navigation event listener
    document.addEventListener('keydown', handleKeyNavigation);
}

// Function to close the modal
function closeModal() {
    var modal = document.getElementById("imageModal");
    modal.style.display = "none";

    // Remove keyboard navigation event listener
    document.removeEventListener('keydown', handleKeyNavigation);
}

// Function to update navigation arrows visibility
function updateNavigationArrows() {
    const prevArrow = document.querySelector('.prev');
    const nextArrow = document.querySelector('.next');

    if (prevArrow) {
        prevArrow.style.display = currentImageIndex === 0 ? 'none' : 'block';
    }

    if (nextArrow) {
        nextArrow.style.display = currentImageIndex === screenshots.length - 1 ? 'none' : 'block';
    }
}

// Function to navigate to the previous or next image
function navigateImages(direction) {
    // Calculate the new index
    let newIndex = currentImageIndex + direction;

    // Check if the new index is valid
    if (newIndex >= 0 && newIndex < screenshots.length) {
        // Update the current image index
        currentImageIndex = newIndex;
        // Update modal image and caption
        var modalImage = document.getElementById("modalImage");
        var caption = document.getElementById("modalCaption");

        modalImage.src = screenshots[currentImageIndex].src;
        caption.innerHTML = screenshots[currentImageIndex].alt;

        // Update navigation arrows visibility
        updateNavigationArrows();
    }
}

// Handle keyboard navigation
function handleKeyNavigation(e) {
    if (e.key === "ArrowLeft" && currentImageIndex > 0) {
        navigateImages(-1);
    } else if (e.key === "ArrowRight" && currentImageIndex < screenshots.length - 1) {
        navigateImages(1);
    } else if (e.key === "Escape") {
        closeModal();
    }
}

// Close the modal if the user clicks anywhere outside the image
window.onclick = function (event) {
    var modal = document.getElementById("imageModal");
    if (event.target == modal) {
        closeModal();
    }
};

function hideBanners() {
    const appBannerInstalled = document.getElementById('app-banner-installed');
    if (appBannerInstalled) appBannerInstalled.style.display = 'none';
}

function showOpenAppBanner() {
    const appBanner = document.getElementById('app-banner');
    const appBannerOpen = document.getElementById('app-banner-open');
    const appBannerInstalled = document.getElementById('app-banner-installed');

    if (appBanner) appBanner.style.display = 'none';
    if (appBannerOpen) appBannerOpen.style.display = 'flex';
    if (appBannerInstalled) appBannerInstalled.style.display = 'none';
}

function showInstallBanner() {
    const appBanner = document.getElementById('app-banner');
    const appBannerOpen = document.getElementById('app-banner-open');
    const appBannerInstalled = document.getElementById('app-banner-installed');

    if (appBanner) appBanner.style.display = 'flex';
    if (appBannerOpen) appBannerOpen.style.display = 'none';
    if (appBannerInstalled) appBannerInstalled.style.display = 'none';
}

// Function to show the installed banner
function showInstalledBanner() {
    const appBanner = document.getElementById('app-banner');
    const appBannerOpen = document.getElementById('app-banner-open');
    const appBannerInstalled = document.getElementById('app-banner-installed');

    if (appBanner) appBanner.style.display = 'none';
    if (appBannerOpen) appBannerOpen.style.display = 'none';
    if (appBannerInstalled) appBannerInstalled.style.display = 'flex';
}

// Detect if app is running as PWA
function isRunningAsPWA() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
}

// Detect if app is installed (but might not be running as PWA)
function isAppInstalled() {
    // Check if the app is in the list of installed apps
    if (window.matchMedia('(display-mode: standalone)').matches) {
        return true;
    }

    // For iOS
    if (navigator.standalone) {
        return true;
    }

    // Check if the beforeinstallprompt event was never fired (suggests already installed)
    if ('beforeinstallprompt' in window && !deferredPrompt) {
        return true;
    }

    return false;
}

async function shareContent() {
    if (navigator.share) {
        try {
            const title = document.querySelector('meta[property="og:title"]').content;
            const description = document.querySelector('meta[property="og:description"]').content;
            const url = "https://church-at-guntur.github.io/church/install-app";

            const introMessage = ``;

            const message = `*హాయ్, Church at Guntur లో భాగస్వాములుగా చేరినందుకు ధన్యవాదములు*.\n\nChurch at Guntur ఆన్లైన్ ద్వారా నిర్వహిస్తున్న మీటింగ్స్ లకు జాయిన్ అవ్వడానికి ఈ App ఉపయోగించుకోగలరు.\nకింద పంపబడిన లింక్ ను క్లిక్ చేసి Install చేసుకోగలరు.\n\n📲 యాప్ లింక్:\n*${url}*\n\n`;

            await navigator.share({
                title: title,
                text: message
            });

            console.log('App shared successfully');
        } catch (error) {
            console.error('Error sharing:', error);
        }
    } else {
        alert('Sharing is not supported on your device/browser.');
        console.log('navigator.share is not available');
    }
}