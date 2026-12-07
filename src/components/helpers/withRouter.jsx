import React, { useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

/**
 * Compatibility HOC for react-router v7: gives class components the
 * `history`, `location` and `params` props that react-router v5's
 * `withRouter` used to provide.
 *
 * react-router ignores `navigate()` calls made before the component that
 * owns `useNavigate` has mounted (e.g. from a wrapped child's
 * componentDidMount), so those calls are queued and replayed once mounted.
 */
export function withRouter(Component) {
    function WithRouter(props) {
        const navigate = useNavigate();
        const location = useLocation();
        const params = useParams();
        const mounted = useRef(false);
        const pending = useRef([]);

        // Passive effect: runs after BrowserRouter has subscribed to history
        // (it does so in a layout effect, after its descendants mount).
        useEffect(() => {
            mounted.current = true;
            const queued = pending.current;
            pending.current = [];
            queued.forEach(args => navigate(...args));
            return () => {
                mounted.current = false;
            };
        }, [navigate]);

        const history = useMemo(() => {
            const go = (...args) => {
                if (mounted.current) {
                    navigate(...args);
                } else {
                    pending.current.push(args);
                }
            };
            return {
                location,
                push: (to, state) => go(to, { state }),
                replace: (to, state) => go(to, { replace: true, state }),
                goBack: () => go(-1),
            };
        }, [navigate, location]);

        return <Component {...props} history={history} location={location} params={params}/>;
    }

    WithRouter.displayName = `withRouter(${Component.displayName || Component.name || 'Component'})`;
    return WithRouter;
}

export default withRouter;
