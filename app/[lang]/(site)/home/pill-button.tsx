import React from "react";

type PillButtonStyleVars = React.CSSProperties & {
  "--pill-bg"?: string;
  "--pill-bg-hovered"?: string;
  "--pill-fg"?: string;
  "--pill-icon-mask"?: string;
  mixBlendMode?: React.CSSProperties["mixBlendMode"];
};

type PillButtonProps = {
  href: string;
  label: string;
  iconMask?: string;
  backgroundColor?: string;
  backgroundColorHovered?: string;
  mixBlendMode?: React.CSSProperties["mixBlendMode"];
  color?: string;
  className?: string;
  target?: React.HTMLAttributeAnchorTarget;
  rel?: string;
};

export function PillButton({
  href,
  label,
  iconMask,
  backgroundColor = "#333",
  backgroundColorHovered = "#444",
  mixBlendMode = "normal",
  color = "#fff",
  className,
  target = "_blank",
  rel = "noopener",
}: PillButtonProps) {
  const style: PillButtonStyleVars = {
    "--pill-bg": backgroundColor,
    "--pill-bg-hovered": backgroundColorHovered,
    "--pill-fg": color,
    "mixBlendMode": mixBlendMode,
  };

  if (iconMask) {
    style["--pill-icon-mask"] = `url('${iconMask}')`;
  }

  const classes = className ? `pill-button ${className}` : "pill-button";

  return (
    <a className={classes} href={href} style={style} target={target} rel={rel}>
      {iconMask ? <span className="pill-button__iconWrap"><span className="pill-button__icon" aria-hidden="true" /></span> : null}
      <span className="pill-button__label">{label}</span>
    </a>
  );
}
