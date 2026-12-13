export default function BrandLogo({
  brand = "Global Tech Tools",
  size = 44,
  variant = "nav",
  src = "/logo.jpeg",
}) {
  const boxClass =
    variant === "footer"
      ? "footer-logo-box"
      : variant === "auth" || variant === "admin"
      ? "auth-logo-box"
      : "brand-logo-box";

  const imgClass = variant === "footer" ? "footer-logo-img" : "brand-logo-img";

  return (
    <span
      className={boxClass}
      style={{ width: `${size}px`, height: `${size}px` }}
      aria-hidden="false"
    >
      <img
        src={src}
        alt={`${brand} official logo`}
        width={size}
        height={size}
        loading="eager"
        decoding="async"
        className={imgClass}
      />
    </span>
  );
}