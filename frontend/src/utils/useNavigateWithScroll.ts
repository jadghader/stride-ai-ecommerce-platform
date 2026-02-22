import { useNavigate, NavigateOptions } from "react-router-dom";

const useNavigateWithScroll = () => {
  const navigate = useNavigate();

  const navigateWithScroll = (to: string, options?: NavigateOptions) => {
    // Scroll to top before navigating
    window.scrollTo(0, 0);
    navigate(to, options);
  };

  return navigateWithScroll;
};

export default useNavigateWithScroll;
