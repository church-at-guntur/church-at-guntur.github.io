document.addEventListener('DOMContentLoaded', () => {
    const homeIcon = document.getElementById('home-icon');
    const bibleIcon = document.getElementById('bible-icon');
    const songsIcon = document.getElementById('songs-icon');
    const programsIcon = document.getElementById('programs-icon');

    const homeScreen = document.getElementById('home-screen');
    const bibleSection = document.getElementById('bible-section');
    const songsSection = document.getElementById('songs-section');
    const programsSection = document.getElementById('programs-section');
    const bottomNav = document.querySelector('.bottom-nav');

    const backHome2 = document.getElementById('back-home2');
    const backHome3 = document.getElementById('back-home3');

    let interacted = false;
    const iframe = document.getElementById('masked-iframe');
    const backBtn = document.getElementById('back-home1');
    const refreshBtn = document.getElementById('refresh-bible');

    const HOME_URL = 'https://www.wordproject.org/bibles/audio/29_telugu/index.htm';
    const songsHOME_URL = 'https://christianlyricz.com/';

    let inBibleHome = false;

    // Bible refresh
    refreshBtn.onclick = () => {
        iframe.src = HOME_URL;
    };

    // Bible back: first press resets the reader, next press leaves the section
    backBtn.onclick = () => {
        if (inBibleHome) {
            pushState('home');
            showHomeScreen();
        } else {
            iframe.src = HOME_URL;
            inBibleHome = true;
        }
    };

    // Track whether the user navigated inside the Bible reader
    iframe.addEventListener('load', () => {
        if (iframe.src !== HOME_URL) {
            inBibleHome = false;
        }
    });

    const iframeSongs = document.getElementById('masked-iframe-songs');
    const loader = document.getElementById('songs-loader');

    // Show loader on page load, hide when the songs page finishes loading
    loader.style.display = 'flex';
    iframeSongs.addEventListener('load', () => {
        loader.style.display = 'none';
    });

    function hideAllSections() {
        homeScreen.style.display = 'none';
        bibleSection.style.display = 'none';
        songsSection.style.display = 'none';
        programsSection.style.display = 'none';
    }

    function showHomeScreen() {
        hideAllSections();
        homeScreen.style.display = 'block';
        bottomNav.classList.remove('hidden');

        if (interacted) {
            homeScreen.classList.remove('slide-left', 'slide-right');
            homeScreen.classList.add('slide-right');
        }
    }

    function showSection(section, animationClass) {
        hideAllSections();
        section.style.display = 'block';
        bottomNav.classList.add('hidden');
        section.classList.add(animationClass);
        interacted = true;
    }

    function pushState(title) {
        history.pushState({ title: title }, title, `#${title}`);
    }

    homeIcon.addEventListener('click', showHomeScreen);

    bibleIcon.addEventListener('click', () => {
        pushState('bible');
        showSection(bibleSection, 'slide-left');
    });

    songsIcon.addEventListener('click', () => {
        pushState('songs');
        showSection(songsSection, 'slide-left');
    });

    programsIcon.addEventListener('click', () => {
        pushState('programs');
        showSection(programsSection, 'slide-left');
    });

    backHome2.addEventListener('click', () => {
        pushState('home');
        showHomeScreen();
    });

    backHome3.addEventListener('click', () => {
        pushState('home');
        showHomeScreen();
    });

    // Songs refresh
    document.getElementById('refresh-songs').addEventListener('click', () => {
        loader.style.display = 'flex';
        iframeSongs.src = songsHOME_URL;
    });

    // Mobile back button returns to home
    window.addEventListener('popstate', showHomeScreen);

    // Show home screen on load, or the section named in the URL hash
    const sectionId = window.location.hash.replace('#', '');
    if (sectionId === 'bible') {
        showSection(bibleSection, 'slide-left');
    } else if (sectionId === 'songs') {
        showSection(songsSection, 'slide-left');
    } else if (sectionId === 'programs') {
        showSection(programsSection, 'slide-left');
    } else {
        showHomeScreen();
    }
});

// Meeting links: the expiry timestamp was never used, so only the base link is built
function generateExpirableLink(meetingType) {
    const tails = {
        'Church-Meeting': 'CM',
        'Bible-Study': 'BS',
        'Sisters-Meet': 'SM',
        'Youth-Meeting': 'YM'
    };

    const baseURL = `https://church-at-guntur.github.io/online/${tails[meetingType]}`;
    return `${baseURL}?meet=${meetingType}`;
}

// Share via the Web Share API
function openWhatsApp(meetingType, link) {
    const meetingName = meetingType.replace(/-/g, ' ');
    const message = `Join the *${meetingName}* at 8pm.\n ${link}\n\n${meetingName} starts at 8:00pm`;

    if (navigator.share) {
        navigator.share({
            title: `${meetingName} Invitation`,
            text: message
        }).catch(error => {
            console.error('Error sharing:', error);
        });
    } 
}

// Service worker registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(reg => console.log('ServiceWorker scope:', reg.scope))
            .catch(err => console.log('ServiceWorker registration failed:', err));
    });
}
