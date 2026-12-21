import { Link } from 'react-router-dom';
import { usePageTransition } from '../context/NavigationContext.jsx';

export default function TransitionLink({
  to,
  state,
  transitionLabel,
  onClick,
  children,
  ...rest
}) {
  const { navigateWithTransition } = usePageTransition();

  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigateWithTransition(to, { state, label: transitionLabel });
  };

  return (
    <Link to={to} state={state} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
