
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

/**
 * Controls opening/closing the 'Add Project' modal based on URL.
 * Keeps modal state in sync with ?add=1 query param.
 */
export function useAddProjectModal() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  // Open modal if ?add=1 is in the URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setIsOpen(params.get("add") === "1");
  }, [location.search]);

  // Closes modal and removes ?add=1 from the URL
  const handleClose = useCallback(() => {
    setIsOpen(false);
    const params = new URLSearchParams(location.search);
    if (params.has("add")) {
      params.delete("add");
      navigate(
        {
          pathname: location.pathname,
          search: params.toString(),
        },
        { replace: true }
      );
    }
  }, [navigate, location.pathname, location.search]);

  // Opens modal and adds ?add=1 to the URL
  const handleOpen = useCallback(() => {
    const params = new URLSearchParams(location.search);
    params.set("add", "1");
    navigate(
      {
        pathname: location.pathname,
        search: params.toString(),
      },
      { replace: true }
    );
  }, [navigate, location.pathname, location.search]);

  return {
    isOpen,
    open: handleOpen,
    close: handleClose,
  };
}
