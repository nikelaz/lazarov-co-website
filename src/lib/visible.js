// Calls show(element) once, when that share of the element has scrolled into view.
export function whenVisible(elements, show, share = 0.3) {
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      show(target);
    }
  }, { threshold: share });
  for (const element of elements) observer.observe(element);
}
