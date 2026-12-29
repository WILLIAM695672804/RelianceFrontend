import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** À chaque changement de page : haut de page, ou section désignée par l'ancre. */
const ScrollToTop = () => {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        const cible = hash && document.getElementById(hash.slice(1));
        if (cible) cible.scrollIntoView();
        else window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname, hash]);

    return null;
};

export default ScrollToTop;
