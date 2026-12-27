import type React from "react";

// A full-width row that centres its content horizontally at a fixed height in the frame.
export const Center = ({
  top,
  bottom,
  children,
}: {
  readonly top?: number;
  readonly bottom?: number;
  readonly children: React.ReactNode;
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top,
      bottom,
      display: "flex",
      justifyContent: "center",
    }}
  >
    {children}
  </div>
);
