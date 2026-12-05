import * as React from "react";
import { cn } from "@/lib/utils";

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  className?: string;
}

type ElementRole = "stroke" | "secondary" | "silhouette";

interface SvgAttrs extends Record<string, string | undefined> {
  role?: ElementRole;
  insetD?: string;
}

type SvgChild = [string, SvgAttrs];

function renderGeometry(
  tag: string,
  attrs: Record<string, string | undefined>,
  key: React.Key,
  overrideAttrs?: Record<string, string | undefined>
) {
  const {
    key: _ignoredKey,
    role: _ignoredRole,
    insetD: _ignoredInsetD,
    ...cleanAttrs
  } = attrs;

  const finalAttrs = overrideAttrs
    ? { ...cleanAttrs, ...overrideAttrs }
    : cleanAttrs;

  if (tag === "circle") {
    return <circle key={key} {...(finalAttrs as React.SVGProps<SVGCircleElement>)} />;
  }
  if (tag === "rect") {
    return <rect key={key} {...(finalAttrs as React.SVGProps<SVGRectElement>)} />;
  }
  return <path key={key} {...(finalAttrs as React.SVGProps<SVGPathElement>)} />;
}

function createHugeicon(elements: readonly SvgChild[], name: string) {
  const silhouettes = elements.filter(([, attrs]) => attrs.role === "silhouette");
  const strokes = elements.filter(([, attrs]) => attrs.role !== "silhouette");
  const hasSilhouette = silhouettes.length > 0;

  const Component = React.memo(
    React.forwardRef<SVGSVGElement, IconProps>(
      ({ size = 18, className, ...props }, ref) => {
        const rawId = React.useId().replace(/:/g, "");
        const duoGradId = `hi-duo-${rawId}`;
        const strokeGradId = `hi-str-${rawId}`;
        const clipId = `hi-clip-${rawId}`;

        return (
          <svg
            ref={ref}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width={size}
            height={size}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn("shrink-0", className)}
            {...props}
          >
            <defs>
              {hasSilhouette && (
                <>
                  <linearGradient
                    id={duoGradId}
                    x1="0"
                    y1="2"
                    x2="0"
                    y2="22"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="currentColor" className="icon-duo-stop-top" />
                    <stop offset="52%" stopColor="currentColor" className="icon-duo-stop-mid" />
                    <stop offset="100%" stopColor="currentColor" className="icon-duo-stop-bot" />
                  </linearGradient>
                  <clipPath id={clipId}>
                    {silhouettes.map(([tag, attrs], i) =>
                      renderGeometry(tag, attrs, `clip-${i}`, {
                        stroke: undefined,
                        strokeWidth: undefined,
                        strokeLinecap: undefined,
                        strokeLinejoin: undefined,
                      })
                    )}
                  </clipPath>
                </>
              )}
              <linearGradient
                id={strokeGradId}
                x1="0"
                y1="2"
                x2="0"
                y2="22"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="currentColor" className="icon-stroke-stop-top" />
                <stop offset="100%" stopColor="currentColor" className="icon-stroke-stop-bot" />
              </linearGradient>
            </defs>

            {hasSilhouette && (
              <>
                <g fill={`url(#${duoGradId})`} stroke="none">
                  {silhouettes.map(([tag, attrs], i) =>
                    renderGeometry(tag, attrs, `sil-${i}`, {
                      stroke: undefined,
                      strokeWidth: undefined,
                      strokeLinecap: undefined,
                      strokeLinejoin: undefined,
                    })
                  )}
                </g>
                <g
                  clipPath={`url(#${clipId})`}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <g
                    transform="translate(0, 0.7)"
                    className="icon-inset-top"
                    strokeWidth="1.15"
                  >
                    {silhouettes.map(([tag, attrs], i) =>
                      renderGeometry(
                        tag,
                        attrs.insetD ? { ...attrs, d: attrs.insetD } : attrs,
                        `in-t-${i}`,
                        {
                          stroke: undefined,
                          strokeWidth: undefined,
                          fillRule: undefined,
                          clipRule: undefined,
                        }
                      )
                    )}
                  </g>
                  <g
                    transform="translate(0, -0.55)"
                    className="icon-inset-bottom"
                    strokeWidth="0.95"
                  >
                    {silhouettes.map(([tag, attrs], i) =>
                      renderGeometry(
                        tag,
                        attrs.insetD ? { ...attrs, d: attrs.insetD } : attrs,
                        `in-b-${i}`,
                        {
                          stroke: undefined,
                          strokeWidth: undefined,
                          fillRule: undefined,
                          clipRule: undefined,
                        }
                      )
                    )}
                  </g>
                </g>
              </>
            )}

            {strokes.map(([tag, attrs], i) => {
              const isSecondary = attrs.role === "secondary";
              return renderGeometry(tag, attrs, `st-${i}`, {
                stroke: `url(#${strokeGradId})`,
                className: isSecondary ? "icon-stroke-secondary" : attrs.className,
              });
            })}
          </svg>
        );
      }
    )
  );
  Component.displayName = name;
  return Component;
}

export const ChevronDownIcon = createHugeicon(
  [["path", { d: "M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }]],
  "ChevronDownIcon"
);

export const Image01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M19 3H5C3.89543 3 3 3.89543 3 5V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V5C21 3.89543 20.1046 3 19 3Z" }],
    ["path", { d: "M19 3H5C3.89543 3 3 3.89543 3 5V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V5C21 3.89543 20.1046 3 19 3Z", strokeWidth: "1.5" }],
    ["circle", { cx: "8.5", cy: "8.5", r: "1.5", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M21 15L16 10L5 21", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Image01Icon"
);

export const ChevronUpIcon = createHugeicon(
  [["path", { d: "M18 15C18 15 13.5811 9.00001 12 9C10.4188 8.99999 6 15 6 15", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }]],
  "ChevronUpIcon"
);

export const ChevronsDownIcon = createHugeicon(
  [
    ["path", { role: "secondary", d: "M18 7C18 7 13.5811 13 12 13C10.4188 13 6 7 6 7", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M18 13C18 13 13.5811 19 12 19C10.4188 19 6 13 6 13", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "ChevronsDownIcon"
);

export const ChevronsUpIcon = createHugeicon(
  [
    ["path", { d: "M18 11C18 11 13.5811 5 12 5C10.4188 5 6 11 6 11", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M18 17C18 17 13.5811 11 12 11C10.4188 11 6 17 6 17", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "ChevronsUpIcon"
);

export const ChevronRightIcon = createHugeicon(
  [["path", { d: "M9.00005 18C9.00005 18 15 13.5811 15 12C15 10.4188 9 6 9 6", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }]],
  "ChevronRightIcon"
);

export const ChevronLeftIcon = createHugeicon(
  [["path", { d: "M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }]],
  "ChevronLeftIcon"
);

export const Cancel01Icon = createHugeicon(
  [
    ["path", { d: "M18.9991 19L5 5.00098", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M19 5L5.00092 18.999", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Cancel01Icon"
);

export const Add01Icon = createHugeicon(
  [
    ["path", { d: "M12 4V20", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M4 12H20", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Add01Icon"
);

export const Tick02Icon = createHugeicon(
  [["path", { d: "M5 14L8.5 17.5L19 6.5", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }]],
  "Tick02Icon"
);

export const Tick01Icon = Tick02Icon;

export const CheckmarkCircle02Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z" }],
    ["path", { d: "M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z", strokeWidth: "1.5" }],
    ["path", { d: "M8 12.5L10.5 15L16 9", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "CheckmarkCircle02Icon"
);

export const CircleIcon = createHugeicon(
  [
    ["circle", { role: "silhouette", cx: "12", cy: "12", r: "10" }],
    ["circle", { cx: "12", cy: "12", r: "10", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "CircleIcon"
);

export const ArrowUp01Icon = createHugeicon(
  [["path", { d: "M17.9998 15C17.9998 15 13.5809 9.00001 11.9998 9C10.4187 8.99999 5.99985 15 5.99985 15", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }]],
  "ArrowUp01Icon"
);

export const Task01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M15.9961 3.50027C17.5496 3.54709 18.4761 3.72035 19.1174 4.36164C19.9961 5.24032 19.9961 6.65451 19.9961 9.4829L19.9961 15.9997C19.9961 18.8282 19.9961 20.2424 19.1174 21.1211C18.2387 21.9997 16.8245 21.9997 13.9961 21.9997L9.99609 21.9997C7.16767 21.9997 5.75346 21.9997 4.87478 21.1211C3.9961 20.2424 3.9961 18.8282 3.99609 15.9998L3.99611 9.48296C3.9961 6.65453 3.9961 5.24031 4.87478 4.36163C5.51606 3.72034 6.44261 3.54708 7.99599 3.50027Z", insetD: "M15.9961 3.50027C17.5496 3.54709 18.4761 3.72035 19.1174 4.36164C19.9961 5.24032 19.9961 6.65451 19.9961 9.4829L19.9961 15.9997C19.9961 18.8282 19.9961 20.2424 19.1174 21.1211C18.2387 21.9997 16.8245 21.9997 13.9961 21.9997L9.99609 21.9997C7.16767 21.9997 5.75346 21.9997 4.87478 21.1211C3.9961 20.2424 3.9961 18.8282 3.99609 15.9998L3.99611 9.48296C3.9961 6.65453 3.9961 5.24031 4.87478 4.36163C5.51606 3.72034 6.44261 3.54708 7.99599 3.50027" }],
    ["path", { d: "M14.4961 2.00027H9.49609C8.66767 2.00027 7.99609 2.67185 7.99609 3.50027C7.99609 4.3287 8.66767 5.00027 9.49609 5.00027H14.4961C15.3245 5.00027 15.9961 4.3287 15.9961 3.50027C15.9961 2.67185 15.3245 2.00027 14.4961 2.00027Z", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M7.99609 15.0003H11.4247M7.99609 11.0003H15.9961", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M15.9961 3.50027C17.5496 3.54709 18.4761 3.72035 19.1174 4.36164C19.9961 5.24032 19.9961 6.65451 19.9961 9.4829L19.9961 15.9997C19.9961 18.8282 19.9961 20.2424 19.1174 21.1211C18.2387 21.9997 16.8245 21.9997 13.9961 21.9997L9.99609 21.9997C7.16767 21.9997 5.75346 21.9997 4.87478 21.1211C3.9961 20.2424 3.9961 18.8282 3.99609 15.9998L3.99611 9.48296C3.9961 6.65453 3.9961 5.24031 4.87478 4.36163C5.51606 3.72034 6.44261 3.54708 7.99599 3.50027", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Task01Icon"
);

export const FunctionOfXIcon = createHugeicon(
  [
    ["path", { d: "M2 18.2222C2.18866 19.0724 2.56908 20 3.56235 20C5.28118 20 5.71088 18.2222 7 12C8.28912 5.77778 8.71882 4 10.4376 4C11.4309 4 11.8113 4.92763 12 5.77778M4.91667 9.77778H10.4376", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M21 12C22.3804 15.253 22.2854 16.9808 21 20", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M12 12C10.6196 15.253 10.7146 16.9808 12 20", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M14.2891 13.9992C15.093 13.9692 15.5515 14.064 15.8227 14.5459C16.1515 15.216 16.9785 17.0679 17.1835 17.472C17.3073 17.6489 17.4715 17.904 17.9995 17.9875L18.7099 18", strokeLinecap: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M19.0025 14C17.8793 14 17.0873 15.288 16.5593 15.936C15.7913 16.944 14.927 18.05 13.9961 18", strokeLinecap: "round", strokeWidth: "1.5" }],
  ],
  "FunctionOfXIcon"
);

export const Calendar03Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M13 4H11C7.22876 4 5.34315 4 4.17157 5.17157C3 6.34315 3 8.22876 3 12V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V12C21 8.22876 21 6.34315 19.8284 5.17157C18.6569 4 16.7712 4 13 4Z" }],
    ["path", { d: "M16 2V6M8 2V6", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M13 4H11C7.22876 4 5.34315 4 4.17157 5.17157C3 6.34315 3 8.22876 3 12V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V12C21 8.22876 21 6.34315 19.8284 5.17157C18.6569 4 16.7712 4 13 4Z", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M3 10H21", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M12.1258 14H12.0008M12.1258 18H12.0008M7.625 14H7.5M7.625 18H7.5M16.625 14H16.5M12.2508 14C12.2508 14.1381 12.1389 14.25 12.0008 14.25C11.8628 14.25 11.7508 14.1381 11.7508 14C11.7508 13.8619 11.8628 13.75 12.0008 13.75C12.1389 13.75 12.2508 13.8619 12.2508 14ZM12.2508 18C12.2508 18.1381 12.1389 18.25 12.0008 18.25C11.8628 18.25 11.7508 18.1381 11.7508 18C11.7508 17.8619 11.8628 17.75 12.0008 17.75C12.1389 17.75 12.2508 17.8619 12.2508 18ZM7.75 14C7.75 14.1381 7.63807 14.25 7.5 14.25C7.36193 14.25 7.25 14.1381 7.25 14C7.25 13.8619 7.36193 13.75 7.5 13.75C7.63807 13.75 7.75 13.8619 7.75 14ZM7.75 18C7.75 18.1381 7.63807 18.25 7.5 18.25C7.36193 18.25 7.25 18.1381 7.25 18C7.25 17.8619 7.36193 17.75 7.5 17.75C7.63807 17.75 7.75 17.8619 7.75 18ZM16.75 14C16.75 14.1381 16.6381 14.25 16.5 14.25C16.3619 14.25 16.25 14.1381 16.25 14C16.25 13.8619 16.3619 13.75 16.5 13.75C16.6381 13.75 16.75 13.8619 16.75 14Z", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Calendar03Icon"
);

export const Note01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M13 3.5H11C7.70017 3.5 6.05025 3.5 5.02513 4.52513C4 5.55025 4 7.20017 4 10.5V15C4 18.2998 4 19.9497 5.02513 20.9749C6.05025 22 7.70017 22 11 22H13C16.2998 22 17.9497 22 18.9749 20.9749C20 19.9497 20 18.2998 20 15V10.5C20 7.20017 20 5.55025 18.9749 4.52512C17.9497 3.5 16.2998 3.5 13 3.5Z" }],
    ["path", { d: "M16.5 2V5M7.5 2V5M12 2V5", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M13 3.5H11C7.70017 3.5 6.05025 3.5 5.02513 4.52513C4 5.55025 4 7.20017 4 10.5V15C4 18.2998 4 19.9497 5.02513 20.9749C6.05025 22 7.70017 22 11 22H13C16.2998 22 17.9497 22 18.9749 20.9749C20 19.9497 20 18.2998 20 15V10.5C20 7.20017 20 5.55025 18.9749 4.52512C17.9497 3.5 16.2998 3.5 13 3.5Z", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M8 15H12M8 11H16", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Note01Icon"
);

export const Sun01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M16.9991 12C16.9991 14.7614 14.7605 17 11.9991 17C9.23766 17 6.99908 14.7614 6.99908 12C6.99908 9.23858 9.23766 7 11.9991 7C14.7605 7 16.9991 9.23858 16.9991 12Z" }],
    ["path", { d: "M16.9991 12C16.9991 14.7614 14.7605 17 11.9991 17C9.23766 17 6.99908 14.7614 6.99908 12C6.99908 9.23858 9.23766 7 11.9991 7C14.7605 7 16.9991 9.23858 16.9991 12Z", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M12.1247 3.25H11.9997M12.1242 20.75H11.9992M20.75 12.125V12M3.25 12.125V12M18.2752 5.90098L18.1868 5.81259M5.90051 18.275L5.81212 18.1866M18.0987 18.2756L18.187 18.1872M5.72429 5.9012L5.81267 5.81282M12.2497 3.25C12.2497 3.38807 12.1378 3.5 11.9997 3.5C11.8616 3.5 11.7497 3.38807 11.7497 3.25C11.7497 3.11193 11.8616 3 11.9997 3C12.1378 3 12.2497 3.11193 12.2497 3.25ZM12.2492 20.75C12.2492 20.8881 12.1373 21 11.9992 21C11.8611 21 11.7492 20.8881 11.7492 20.75C11.7492 20.6119 11.8611 20.5 11.9992 20.5C12.1373 20.5 12.2492 20.6119 12.2492 20.75ZM20.75 12.25C20.6119 12.25 20.5 12.1381 20.5 12C20.5 11.8619 20.6119 11.75 20.75 11.75C20.8881 11.75 21 11.8619 21 12C21 12.1381 20.8881 12.25 20.75 12.25ZM3.25 12.25C3.11193 12.25 3 12.1381 3 12C3 11.8619 3.11193 11.75 3.25 11.75C3.38807 11.75 3.5 11.8619 3.5 12C3.5 12.1381 3.38807 12.25 3.25 12.25ZM18.3636 5.98937C18.266 6.087 18.1077 6.087 18.01 5.98937C17.9124 5.89174 17.9124 5.73345 18.01 5.63582C18.1077 5.53819 18.266 5.53819 18.3636 5.63582C18.4612 5.73345 18.4612 5.89174 18.3636 5.98937ZM5.9889 18.3634C5.89127 18.461 5.73297 18.461 5.63534 18.3634C5.53771 18.2658 5.53771 18.1075 5.63534 18.0099C5.73297 17.9122 5.89127 17.9122 5.9889 18.0099C6.08653 18.1075 6.08653 18.2658 5.9889 18.3634ZM18.0103 18.364C17.9126 18.2663 17.9126 18.108 18.0103 18.0104C18.1079 17.9128 18.2662 17.9128 18.3638 18.0104C18.4614 18.108 18.4614 18.2663 18.3638 18.364C18.2662 18.4616 18.1079 18.4616 18.0103 18.364ZM5.6359 5.98959C5.53827 5.89196 5.53827 5.73367 5.6359 5.63604C5.73353 5.53841 5.89182 5.53841 5.98945 5.63604C6.08708 5.73367 6.08708 5.89196 5.98945 5.98959C5.89182 6.08722 5.73353 6.08722 5.6359 5.98959Z", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Sun01Icon"
);

export const Sun03Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M17 12C17 14.7614 14.7614 17 12 17C9.23858 17 7 14.7614 7 12C7 9.23858 9.23858 7 12 7C14.7614 7 17 9.23858 17 12Z" }],
    ["path", { d: "M17 12C17 14.7614 14.7614 17 12 17C9.23858 17 7 14.7614 7 12C7 9.23858 9.23858 7 12 7C14.7614 7 17 9.23858 17 12Z", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M12 2V3.5M12 20.5V22M19.0708 19.0713L18.0101 18.0106M5.98926 5.98926L4.9286 4.9286M22 12H20.5M3.5 12H2M19.0713 4.92871L18.0106 5.98937M5.98975 18.0107L4.92909 19.0714", strokeLinecap: "round", strokeWidth: "1.5" }],
  ],
  "Sun03Icon"
);

export const Moon02Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" }],
    ["path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Moon02Icon"
);

export const Moon01Icon = Moon02Icon;

export const Clock01Icon = createHugeicon(
  [
    ["circle", { role: "silhouette", cx: "12", cy: "12", r: "10" }],
    ["circle", { cx: "12", cy: "12", r: "10", strokeWidth: "1.5" }],
    ["path", { d: "M12 8V12L14 14", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Clock01Icon"
);

export const Delete02Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M18.8516 16.3743L19.5 6H4.5L5.14839 16.3743C5.315 19.0401 5.39831 20.373 6.26426 21.1865C7.13021 22 8.46571 22 11.1367 22H12.8633C15.5343 22 16.8698 22 17.7357 21.1865C18.6017 20.373 18.685 19.0401 18.8516 16.3743Z" }],
    ["path", { d: "M18.8516 16.3743L19.5 6H4.5L5.14839 16.3743C5.315 19.0401 5.39831 20.373 6.26426 21.1865C7.13021 22 8.46571 22 11.1367 22H12.8633C15.5343 22 16.8698 22 17.7357 21.1865C18.6017 20.373 18.685 19.0401 18.8516 16.3743Z", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M16 6H21M16 6L15.3778 4.34082C15.0007 3.33524 14.8122 2.83245 14.4402 2.50292C14.3213 2.39765 14.1904 2.3069 14.0501 2.2326C13.6109 2 13.074 2 12 2C10.926 2 10.3891 2 9.9499 2.2326C9.8096 2.3069 9.67865 2.39765 9.55982 2.50292C9.18783 2.83245 8.99928 3.33524 8.62219 4.34082L8 6M16 6H8M3 6H8", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M9.5 11V17M14.5 11V17", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Delete02Icon"
);

export const PencilEdit01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M15.2141 5.98239L16.6158 4.58063C17.39 3.80646 18.6452 3.80646 19.4194 4.58063C20.1935 5.3548 20.1935 6.60998 19.4194 7.38415L18.0176 8.78591L9.78375 17.0198C8.73844 18.0651 8.21579 18.5877 7.57889 18.9436C6.94199 19.2995 5.43809 19.6576 4 20C4.3424 18.5619 4.70047 17.058 5.05637 16.4211C5.41226 15.7842 5.93493 15.2616 6.98023 14.2163L15.2141 5.98239Z" }],
    ["path", { d: "M15.2141 5.98239L16.6158 4.58063C17.39 3.80646 18.6452 3.80646 19.4194 4.58063C20.1935 5.3548 20.1935 6.60998 19.4194 7.38415L18.0176 8.78591M15.2141 5.98239L6.98023 14.2163C5.93493 15.2616 5.41226 15.7842 5.05637 16.4211C4.70047 17.058 4.3424 18.5619 4 20C5.43809 19.6576 6.94199 19.2995 7.57889 18.9436C8.21579 18.5877 8.73844 18.0651 9.78375 17.0198L18.0176 8.78591M15.2141 5.98239L18.0176 8.78591", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M11 20H17", strokeLinecap: "round", strokeWidth: "1.5" }],
  ],
  "PencilEdit01Icon"
);

export const PencilEdit02Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M16.4249 4.60509L17.4149 3.6151C18.2351 2.79497 19.5648 2.79497 20.3849 3.6151C21.205 4.43524 21.205 5.76493 20.3849 6.58507L19.3949 7.57506L12.7356 14.2344C12.228 14.7419 11.5922 15.102 10.8959 15.276L8 16L8.72397 13.1041C8.89804 12.4078 9.25807 11.772 9.76558 11.2644L16.4249 4.60509Z" }],
    ["path", { d: "M16.4249 4.60509L17.4149 3.6151C18.2351 2.79497 19.5648 2.79497 20.3849 3.6151C21.205 4.43524 21.205 5.76493 20.3849 6.58507L19.3949 7.57506M16.4249 4.60509L9.76558 11.2644C9.25807 11.772 8.89804 12.4078 8.72397 13.1041L8 16L10.8959 15.276C11.5922 15.102 12.228 14.7419 12.7356 14.2344L19.3949 7.57506M16.4249 4.60509L19.3949 7.57506", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M18.9999 13.5C18.9999 16.7875 18.9999 18.4312 18.092 19.5376C17.9258 19.7401 17.7401 19.9258 17.5375 20.092C16.4312 21 14.7874 21 11.4999 21H11C7.22876 21 5.34316 21 4.17159 19.8284C3.00003 18.6569 3 16.7712 3 13V12.5C3 9.21252 3 7.56879 3.90794 6.46244C4.07417 6.2599 4.2599 6.07417 4.46244 5.90794C5.56879 5 7.21252 5 10.5 5", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "PencilEdit02Icon"
);

export const RotateCcwIcon = createHugeicon(
  [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M3 3v5h5", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "RotateCcwIcon"
);

export const ArrowReloadHorizontalIcon = RotateCcwIcon;

export const StarIcon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M12.7972 2.90494C13.2554 3.57043 13.9479 4.70769 14.6514 6.04507C15.1942 7.07701 15.4657 7.59298 15.8551 7.86959C16.2444 8.14621 16.812 8.2313 17.9472 8.40149C19.5204 8.63736 20.6806 8.89214 21.3467 9.05516C21.735 9.15017 21.9976 9.50036 21.9976 9.9001C21.9976 10.1262 21.9127 10.344 21.7606 10.5113C21.0637 11.2777 20.3487 12.0836 19.4701 12.961C18.605 13.8249 18.1724 14.2569 18.0253 14.7261C17.8781 15.1954 17.9834 15.7792 18.1939 16.9469C18.3735 17.9433 18.5569 19.1306 18.6921 20.4219C18.7528 21.0024 18.2921 21.5 17.7085 21.5C17.6522 21.5 17.5967 21.4962 17.542 21.4824C17.0502 21.3578 15.919 20.7845 14.1246 19.7243C13.0722 19.1025 12.5461 18.7917 11.9993 18.7917C11.4526 18.7917 10.9265 19.1026 9.87427 19.7244C8.08025 20.7845 6.94977 21.3578 6.45797 21.4824C6.40334 21.4962 6.34784 21.5 6.29148 21.5C5.70788 21.5 5.24716 21.0024 5.30793 20.4219C5.44314 19.1306 5.6265 17.9433 5.80612 16.9469C6.01661 15.7792 6.12186 15.1954 5.97471 14.7261C5.82756 14.2569 5.395 13.8249 4.52987 12.961C3.65132 12.0836 2.93633 11.2777 2.23944 10.5113C2.08729 10.344 2.00244 10.1262 2.00244 9.9001C2.00244 9.50036 2.265 9.15017 2.65328 9.05516C3.31945 8.89214 4.4796 8.63736 6.05284 8.40149C7.18801 8.2313 7.75559 8.14621 8.14498 7.86958C8.53437 7.59295 8.80577 7.07698 9.34859 6.04505C10.0521 4.70768 10.7445 3.57044 11.2026 2.90495C11.3825 2.64364 11.6827 2.5 11.9999 2.5C12.3171 2.5 12.6173 2.64364 12.7972 2.90494Z" }],
    ["path", { d: "M12.7972 2.90494C13.2554 3.57043 13.9479 4.70769 14.6514 6.04507C15.1942 7.07701 15.4657 7.59298 15.8551 7.86959C16.2444 8.14621 16.812 8.2313 17.9472 8.40149C19.5204 8.63736 20.6806 8.89214 21.3467 9.05516C21.735 9.15017 21.9976 9.50036 21.9976 9.9001C21.9976 10.1262 21.9127 10.344 21.7606 10.5113C21.0637 11.2777 20.3487 12.0836 19.4701 12.961C18.605 13.8249 18.1724 14.2569 18.0253 14.7261C17.8781 15.1954 17.9834 15.7792 18.1939 16.9469C18.3735 17.9433 18.5569 19.1306 18.6921 20.4219C18.7528 21.0024 18.2921 21.5 17.7085 21.5C17.6522 21.5 17.5967 21.4962 17.542 21.4824C17.0502 21.3578 15.919 20.7845 14.1246 19.7243C13.0722 19.1025 12.5461 18.7917 11.9993 18.7917C11.4526 18.7917 10.9265 19.1026 9.87427 19.7244C8.08025 20.7845 6.94977 21.3578 6.45797 21.4824C6.40334 21.4962 6.34784 21.5 6.29148 21.5C5.70788 21.5 5.24716 21.0024 5.30793 20.4219C5.44314 19.1306 5.6265 17.9433 5.80612 16.9469C6.01661 15.7792 6.12186 15.1954 5.97471 14.7261C5.82756 14.2569 5.395 13.8249 4.52987 12.961C3.65132 12.0836 2.93633 11.2777 2.23944 10.5113C2.08729 10.344 2.00244 10.1262 2.00244 9.9001C2.00244 9.50036 2.265 9.15017 2.65328 9.05516C3.31945 8.89214 4.4796 8.63736 6.05284 8.40149C7.18801 8.2313 7.75559 8.14621 8.14498 7.86958C8.53437 7.59295 8.80577 7.07698 9.34859 6.04505C10.0521 4.70768 10.7445 3.57044 11.2026 2.90495C11.3825 2.64364 11.6827 2.5 11.9999 2.5C12.3171 2.5 12.6173 2.64364 12.7972 2.90494Z", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "StarIcon"
);

export const FloppyDiskIcon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M3 11.8584C3 7.28199 3 4.99376 4.38674 3.54394C4.43797 3.49038 4.49038 3.43797 4.54394 3.38674C5.99376 2 8.28199 2 12.8584 2C13.943 2 14.4655 2.00376 14.9628 2.18936C15.4417 2.3681 15.8429 2.70239 16.6452 3.37099L18.8411 5.20092C19.9027 6.08561 20.4335 6.52795 20.7168 7.13266C21 7.73737 21 8.42833 21 9.81025V13C21 16.7497 21 18.6246 20.0451 19.9389C19.7367 20.3634 19.3634 20.7367 18.9389 21.0451C17.6246 22 15.7497 22 12 22C8.25027 22 6.3754 22 5.06107 21.0451C4.6366 20.7367 4.26331 20.3634 3.95491 19.9389C3 18.6246 3 16.7497 3 13V11.8584Z" }],
    ["path", { role: "secondary", d: "M8 22V19C8 17.1144 8 16.1716 8.58579 15.5858C9.17157 15 10.1144 15 12 15C13.8856 15 14.8284 15 15.4142 15.5858C16 16.1716 16 17.1144 16 19V22", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M10 7H14", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M3 11.8584C3 7.28199 3 4.99376 4.38674 3.54394C4.43797 3.49038 4.49038 3.43797 4.54394 3.38674C5.99376 2 8.28199 2 12.8584 2C13.943 2 14.4655 2.00376 14.9628 2.18936C15.4417 2.3681 15.8429 2.70239 16.6452 3.37099L18.8411 5.20092C19.9027 6.08561 20.4335 6.52795 20.7168 7.13266C21 7.73737 21 8.42833 21 9.81025V13C21 16.7497 21 18.6246 20.0451 19.9389C19.7367 20.3634 19.3634 20.7367 18.9389 21.0451C17.6246 22 15.7497 22 12 22C8.25027 22 6.3754 22 5.06107 21.0451C4.6366 20.7367 4.26331 20.3634 3.95491 19.9389C3 18.6246 3 16.7497 3 13V11.8584Z", strokeWidth: "1.5" }],
  ],
  "FloppyDiskIcon"
);

export const ViewIcon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M21.544 11.045C21.848 11.4713 22 11.6845 22 12C22 12.3155 21.848 12.5287 21.544 12.955C20.1779 14.8706 16.6892 19 12 19C7.31078 19 3.8221 14.8706 2.45604 12.955C2.15201 12.5287 2 12.3155 2 12C2 11.6845 2.15201 11.4713 2.45604 11.045C3.8221 9.12944 7.31078 5 12 5C16.6892 5 20.1779 9.12944 21.544 11.045Z" }],
    ["path", { d: "M21.544 11.045C21.848 11.4713 22 11.6845 22 12C22 12.3155 21.848 12.5287 21.544 12.955C20.1779 14.8706 16.6892 19 12 19C7.31078 19 3.8221 14.8706 2.45604 12.955C2.15201 12.5287 2 12.3155 2 12C2 11.6845 2.15201 11.4713 2.45604 11.045C3.8221 9.12944 7.31078 5 12 5C16.6892 5 20.1779 9.12944 21.544 11.045Z", strokeWidth: "1.5" }],
    ["path", { d: "M15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15C13.6569 15 15 13.6569 15 12Z", strokeWidth: "1.5" }],
  ],
  "ViewIcon"
);

export const Search01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z" }],
    ["path", { d: "M17 17L21 21", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Search01Icon"
);

export const Download01Icon = createHugeicon(
  [
    ["path", { role: "secondary", d: "M2.99969 17.0002C2.99969 17.9302 2.99969 18.3952 3.10192 18.7767C3.37932 19.8119 4.18796 20.6206 5.22324 20.898C5.60474 21.0002 6.06972 21.0002 6.99969 21.0002L16.9997 21.0002C17.9297 21.0002 18.3947 21.0002 18.7762 20.898C19.8114 20.6206 20.6201 19.8119 20.8975 18.7767C20.9997 18.3952 20.9997 17.9302 20.9997 17.0002", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M16.4998 11.5002C16.4998 11.5002 13.1856 16.0002 11.9997 16.0002C10.8139 16.0002 7.49976 11.5002 7.49976 11.5002M11.9997 15.0002V3.00016", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Download01Icon"
);

export const Upload01Icon = createHugeicon(
  [
    ["path", { role: "secondary", d: "M2.99994 17C2.99994 17.93 2.99994 18.395 3.10216 18.7765C3.37956 19.8117 4.18821 20.6204 5.22348 20.8978C5.60498 21 6.06997 21 6.99994 21L16.9999 21C17.9299 21 18.3949 21 18.7764 20.8978C19.8117 20.6204 20.6203 19.8117 20.8977 18.7765C20.9999 18.395 20.9999 17.93 20.9999 17", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M16.5 7.49993C16.5 7.49993 13.1858 2.99997 12 2.99996C10.8141 2.99995 7.50002 7.49996 7.50002 7.49996M12 3.99996V16", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Upload01Icon"
);

export const Copy01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M7.5 14.5C7.5 11.2002 7.5 9.55025 8.52513 8.52513C9.55025 7.5 11.2002 7.5 14.5 7.5C17.7998 7.5 19.4497 7.5 20.4749 8.52513C21.5 9.55025 21.5 11.2002 21.5 14.5C21.5 17.7998 21.5 19.4497 20.4749 20.4749C19.4497 21.5 17.7998 21.5 14.5 21.5C11.2002 21.5 9.55025 21.5 8.52513 20.4749C7.5 19.4497 7.5 17.7998 7.5 14.5Z" }],
    ["path", { d: "M7.5 14.5C7.5 11.2002 7.5 9.55025 8.52513 8.52513C9.55025 7.5 11.2002 7.5 14.5 7.5C17.7998 7.5 19.4497 7.5 20.4749 8.52513C21.5 9.55025 21.5 11.2002 21.5 14.5C21.5 17.7998 21.5 19.4497 20.4749 20.4749C19.4497 21.5 17.7998 21.5 14.5 21.5C11.2002 21.5 9.55025 21.5 8.52513 20.4749C7.5 19.4497 7.5 17.7998 7.5 14.5Z", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M7.5 16.5C6.10355 16.5 5.40533 16.5 4.84402 16.3036C3.83866 15.9518 3.0482 15.1613 2.69641 14.156C2.5 13.5947 2.5 12.8964 2.5 11.5V9.5C2.5 6.20017 2.5 4.55025 3.52513 3.52513C4.55025 2.5 6.20017 2.5 9.5 2.5H11.5C12.8964 2.5 13.5947 2.5 14.156 2.69641C15.1613 3.0482 15.9518 3.83866 16.3036 4.84402C16.5 5.40533 16.5 6.10355 16.5 7.5", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "Copy01Icon"
);

export const InformationCircleIcon = createHugeicon(
  [
    ["circle", { role: "silhouette", cx: "12", cy: "12", r: "10" }],
    ["circle", { cx: "12", cy: "12", r: "10", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M12 16V12", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
    ["path", { d: "M12.125 8.25H12M12.25 8.25C12.25 8.11193 12.1381 8 12 8C11.8619 8 11.75 8.11193 11.75 8.25C11.75 8.38807 11.8619 8.5 12 8.5C12.1381 8.5 12.25 8.38807 12.25 8.25Z", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ],
  "InformationCircleIcon"
);

export const Bug02Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M19 13C19 16.866 15.866 20 12 20C8.13401 20 5 16.866 5 13V11C5 7.13401 8.13401 4 12 4C15.866 4 19 7.13401 19 11V13Z" }],
    ["path", { role: "secondary", d: "M12 9V20", strokeWidth: "1.5", strokeLinecap: "round" }],
    ["path", { d: "M19 13C19 16.866 15.866 20 12 20C8.13401 20 5 16.866 5 13V11C5 7.13401 8.13401 4 12 4C15.866 4 19 7.13401 19 11V13Z", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M5 10H2M22 10H19M5 15H2M22 15H19M18 5L20 3M6 5L4 3", strokeWidth: "1.5", strokeLinecap: "round" }],
  ],
  "Bug02Icon"
);

export const Bulb01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M12 3C7.58172 3 4 6.58172 4 11C4 13.5264 5.17112 15.7792 7 17.2454V18H17V17.2454C18.8289 15.7792 20 13.5264 20 11C20 6.58172 16.4183 3 12 3Z" }],
    ["path", { role: "secondary", d: "M9 21H15M10 18H14", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
    ["path", { d: "M12 3C7.58172 3 4 6.58172 4 11C4 13.5264 5.17112 15.7792 7 17.2454V18H17V17.2454C18.8289 15.7792 20 13.5264 20 11C20 6.58172 16.4183 3 12 3Z", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
  ],
  "Bulb01Icon"
);

export const MessageEdit01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 13.4872 3.36093 14.89 4 16.1246L3 21L7.87542 20C9.10996 20.6391 10.5128 21 12 21Z" }],
    ["path", { d: "M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 13.4872 3.36093 14.89 4 16.1246L3 21L7.87542 20C9.10996 20.6391 10.5128 21 12 21Z", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
    ["path", { d: "M9 12H15M12 9V15", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
  ],
  "MessageEdit01Icon"
);

export const Send01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M22 2L15 22L11 13L2 9L22 2Z" }],
    ["path", { role: "secondary", d: "M22 2L11 13", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
    ["path", { d: "M22 2L15 22L11 13L2 9L22 2Z", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
  ],
  "Send01Icon"
);

export const Computer01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M3 5C3 3.89543 3.89543 3 5 3H19C20.1046 3 21 3.89543 21 5V15C21 16.1046 20.1046 17 19 17H5C3.89543 17 3 16.1046 3 15V5Z" }],
    ["path", { d: "M3 5C3 3.89543 3.89543 3 5 3H19C20.1046 3 21 3.89543 21 5V15C21 16.1046 20.1046 17 19 17H5C3.89543 17 3 16.1046 3 15V5Z", strokeWidth: "1.5" }],
    ["path", { role: "secondary", d: "M12 17V21M8 21H16M7 14H17", strokeWidth: "1.5", strokeLinecap: "round" }],
  ],
  "Computer01Icon"
);

export const GithubIcon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M16 22v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22Z", insetD: "M16 22v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" }],
    ["path", { d: "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
  ],
  "GithubIcon"
);

export const UserIcon = createHugeicon(
  [
    ["circle", { role: "silhouette", cx: "12", cy: "8", r: "4" }],
    ["path", { role: "silhouette", d: "M20 21C20 16.5817 16.4183 13 12 13C7.58172 13 4 16.5817 4 21Z", insetD: "M20 21C20 16.5817 16.4183 13 12 13C7.58172 13 4 16.5817 4 21" }],
    ["circle", { cx: "12", cy: "8", r: "4", strokeWidth: "1.5" }],
    ["path", { d: "M20 21C20 16.5817 16.4183 13 12 13C7.58172 13 4 16.5817 4 21", strokeWidth: "1.5", strokeLinecap: "round" }],
  ],
  "UserIcon"
);

export const MoreHorizontalIcon = createHugeicon(
  [
    ["circle", { role: "silhouette", cx: "12", cy: "12", r: "1.45" }],
    ["circle", { role: "silhouette", cx: "19", cy: "12", r: "1.45" }],
    ["circle", { role: "silhouette", cx: "5", cy: "12", r: "1.45" }],
    ["circle", { cx: "12", cy: "12", r: "1.45", strokeWidth: "1.25" }],
    ["circle", { cx: "19", cy: "12", r: "1.45", strokeWidth: "1.25" }],
    ["circle", { cx: "5", cy: "12", r: "1.45", strokeWidth: "1.25" }],
  ],
  "MoreHorizontalIcon"
);

export const MoreVerticalIcon = createHugeicon(
  [
    ["circle", { role: "silhouette", cx: "12", cy: "12", r: "1.45" }],
    ["circle", { role: "silhouette", cx: "12", cy: "5", r: "1.45" }],
    ["circle", { role: "silhouette", cx: "12", cy: "19", r: "1.45" }],
    ["circle", { cx: "12", cy: "12", r: "1.45", strokeWidth: "1.25" }],
    ["circle", { cx: "12", cy: "5", r: "1.45", strokeWidth: "1.25" }],
    ["circle", { cx: "12", cy: "19", r: "1.45", strokeWidth: "1.25" }],
  ],
  "MoreVerticalIcon"
);

export const Lock01Icon = createHugeicon(
  [
    ["rect", { role: "silhouette", x: "4", y: "10", width: "16", height: "11", rx: "3" }],
    ["rect", { x: "4", y: "10", width: "16", height: "11", rx: "3", strokeWidth: "1.5" }],
    ["path", { d: "M8 10V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V10", strokeWidth: "1.5", strokeLinecap: "round" }],
    ["path", { d: "M12 15.5h.01", strokeWidth: "2", strokeLinecap: "round" }],
  ],
  "Lock01Icon"
);

export const Sliders01Icon = createHugeicon(
  [
    ["circle", { role: "silhouette", cx: "9", cy: "7", r: "2.25" }],
    ["circle", { role: "silhouette", cx: "15", cy: "17", r: "2.25" }],
    ["path", { role: "secondary", d: "M4 7H6.75M11.25 7H20M4 17H12.75M17.25 17H20", strokeWidth: "1.5", strokeLinecap: "round" }],
    ["circle", { cx: "9", cy: "7", r: "2.25", strokeWidth: "1.5" }],
    ["circle", { cx: "15", cy: "17", r: "2.25", strokeWidth: "1.5" }],
  ],
  "Sliders01Icon"
);

export const Folder01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M3 7C3 5.34315 4.34315 4 6 4H9.17157C9.70201 4 10.2107 4.21071 10.5858 4.58579L12 6H18C19.6569 6 21 7.34315 21 9V17C21 18.6569 19.6569 20 18 20H6C4.34315 20 3 18.6569 3 17V7Z" }],
    ["path", { d: "M3 7C3 5.34315 4.34315 4 6 4H9.17157C9.70201 4 10.2107 4.21071 10.5858 4.58579L12 6H18C19.6569 6 21 7.34315 21 9V17C21 18.6569 19.6569 20 18 20H6C4.34315 20 3 18.6569 3 17V7Z", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
  ],
  "Folder01Icon"
);

export const CpuIcon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M7 7H17V17H7V7ZM10 10V14H14V10H10Z", fillRule: "evenodd", clipRule: "evenodd" }],
    ["path", { d: "M7 7H17V17H7V7Z", strokeWidth: "1.5", strokeLinejoin: "round" }],
    ["path", { role: "secondary", d: "M9 2V4M15 2V4M9 20V22M15 20V22M2 9H4M2 15H4M20 9H22M20 15H22", strokeWidth: "1.5", strokeLinecap: "round" }],
    ["path", { d: "M10 10H14V14H10V10Z", strokeWidth: "1.5", strokeLinejoin: "round" }],
  ],
  "CpuIcon"
);

export const Layers01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M12 3L3 8L12 13L21 8L12 3Z" }],
    ["path", { d: "M12 3L3 8L12 13L21 8L12 3Z", strokeWidth: "1.5", strokeLinejoin: "round" }],
    ["path", { role: "secondary", d: "M3 12.5L12 17.5L21 12.5", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
    ["path", { role: "secondary", d: "M3 17L12 22L21 17", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
  ],
  "Layers01Icon"
);

export const File01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M14 2H7C5.34315 2 4 3.34315 4 5V19C4 20.6569 5.34315 22 7 22H17C18.6569 22 20 20.6569 20 19V8L14 2Z" }],
    ["path", { d: "M14 2H7C5.34315 2 4 3.34315 4 5V19C4 20.6569 5.34315 22 7 22H17C18.6569 22 20 20.6569 20 19V8L14 2Z", strokeWidth: "1.5", strokeLinejoin: "round" }],
    ["path", { role: "secondary", d: "M14 2V8H20", strokeWidth: "1.5", strokeLinejoin: "round" }],
    ["path", { role: "secondary", d: "M8 13H16M8 17H13", strokeWidth: "1.5", strokeLinecap: "round" }],
  ],
  "File01Icon"
);

export const Settings02Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1ZM15 12A3 3 0 1 0 9 12A3 3 0 1 0 15 12Z", fillRule: "evenodd", clipRule: "evenodd" }],
    ["circle", { cx: "12", cy: "12", r: "3", strokeWidth: "1.5" }],
    ["path", { d: "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
  ],
  "Settings02Icon"
);

export const ShieldCheckIcon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M12 2L4 5.5V11.5C4 16.5 7.5 20.5 12 22C16.5 20.5 20 16.5 20 11.5V5.5L12 2Z" }],
    ["path", { d: "M12 2L4 5.5V11.5C4 16.5 7.5 20.5 12 22C16.5 20.5 20 16.5 20 11.5V5.5L12 2Z", strokeWidth: "1.5", strokeLinejoin: "round" }],
    ["path", { d: "M9 12L11 14L15 10", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
  ],
  "ShieldCheckIcon"
);

export const BookOpen01Icon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M2 4.5C2 3.67157 2.67157 3 3.5 3H8.5C10.433 3 12 4.567 12 6.5V20C12 18.8954 11.1046 18 10 18H3.5C2.67157 18 2 17.3284 2 16.5V4.5Z" }],
    ["path", { role: "silhouette", d: "M22 4.5C22 3.67157 21.3284 3 20.5 3H15.5C13.567 3 12 4.567 12 6.5V20C12 18.8954 12.8954 18 14 18H20.5C21.3284 18 22 17.3284 22 16.5V4.5Z" }],
    ["path", { d: "M2 4.5C2 3.67157 2.67157 3 3.5 3H8.5C10.433 3 12 4.567 12 6.5V20C12 18.8954 11.1046 18 10 18H3.5C2.67157 18 2 17.3284 2 16.5V4.5Z", strokeWidth: "1.5", strokeLinejoin: "round" }],
    ["path", { d: "M22 4.5C22 3.67157 21.3284 3 20.5 3H15.5C13.567 3 12 4.567 12 6.5V20C12 18.8954 12.8954 18 14 18H20.5C21.3284 18 22 17.3284 22 16.5V4.5Z", strokeWidth: "1.5", strokeLinejoin: "round" }],
  ],
  "BookOpen01Icon"
);

export const ArrowRight01Icon = createHugeicon(
  [
    ["path", { role: "secondary", d: "M5 12H19", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
    ["path", { d: "M19 12L13 6M19 12L13 18", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }],
  ],
  "ArrowRight01Icon"
);

export const PlusSignCircleIcon = createHugeicon(
  [
    ["circle", { role: "silhouette", cx: "12", cy: "12", r: "10" }],
    ["circle", { cx: "12", cy: "12", r: "10", strokeWidth: "1.5" }],
    ["path", { d: "M12 8V16M8 12H16", strokeWidth: "1.5", strokeLinecap: "round" }],
  ],
  "PlusSignCircleIcon"
);

export const SidebarLeftIcon = createHugeicon(
  [
    ["path", { role: "silhouette", d: "M6 4H9V20H6C4.34315 20 3 18.6569 3 17V7C3 5.34315 4.34315 4 6 4Z" }],
    ["rect", { x: "3", y: "4", width: "18", height: "16", rx: "3", strokeWidth: "1.5" }],
    ["path", { d: "M9 4V20", strokeWidth: "1.5" }],
  ],
  "SidebarLeftIcon"
);

export const Menu01Icon = createHugeicon(
  [
    ["path", { d: "M4 7H20", strokeWidth: "1.5", strokeLinecap: "round" }],
    ["path", { role: "secondary", d: "M4 12H20", strokeWidth: "1.5", strokeLinecap: "round" }],
    ["path", { d: "M4 17H20", strokeWidth: "1.5", strokeLinecap: "round" }],
  ],
  "Menu01Icon"
);

export const GithubMarkIcon = React.memo(
  React.forwardRef<SVGSVGElement, IconProps>(
    ({ size = 18, className, ...props }, ref) => (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="currentColor"
        className={cn("shrink-0", className)}
        {...props}
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
        />
      </svg>
    )
  )
);
GithubMarkIcon.displayName = "GithubMarkIcon";

export const StarSolidIcon = React.memo(
  React.forwardRef<SVGSVGElement, IconProps>(
    ({ size = 16, className, ...props }, ref) => (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="currentColor"
        className={cn("shrink-0", className)}
        {...props}
      >
        <path d="M12.7972 2.90494C13.2554 3.57043 13.9479 4.70769 14.6514 6.04507C15.1942 7.07701 15.4657 7.59298 15.8551 7.86959C16.2444 8.14621 16.812 8.2313 17.9472 8.40149C19.5204 8.63736 20.6806 8.89214 21.3467 9.05516C21.735 9.15017 21.9976 9.50036 21.9976 9.9001C21.9976 10.1262 21.9127 10.344 21.7606 10.5113C21.0637 11.2777 20.3487 12.0836 19.4701 12.961C18.605 13.8249 18.1724 14.2569 18.0253 14.7261C17.8781 15.1954 17.9834 15.7792 18.1939 16.9469C18.3735 17.9433 18.5569 19.1306 18.6921 20.4219C18.7528 21.0024 18.2921 21.5 17.7085 21.5C17.6522 21.5 17.5967 21.4962 17.542 21.4824C17.0502 21.3578 15.919 20.7845 14.1246 19.7243C13.0722 19.1025 12.5461 18.7917 11.9993 18.7917C11.4526 18.7917 10.9265 19.1026 9.87427 19.7244C8.08025 20.7845 6.94977 21.3578 6.45797 21.4824C6.40334 21.4962 6.34784 21.5 6.29148 21.5C5.70788 21.5 5.24716 21.0024 5.30793 20.4219C5.44314 19.1306 5.6265 17.9433 5.80612 16.9469C6.01661 15.7792 6.12186 15.1954 5.97471 14.7261C5.82756 14.2569 5.395 13.8249 4.52987 12.961C3.65132 12.0836 2.93633 11.2777 2.23944 10.5113C2.08729 10.344 2.00244 10.1262 2.00244 9.9001C2.00244 9.50036 2.265 9.15017 2.65328 9.05516C3.31945 8.89214 4.4796 8.63736 6.05284 8.40149C7.18801 8.2313 7.75559 8.14621 8.14498 7.86958C8.53437 7.59295 8.80577 7.07698 9.34859 6.04505C10.0521 4.70768 10.7445 3.57044 11.2026 2.90495C11.3825 2.64364 11.6827 2.5 11.9999 2.5C12.3171 2.5 12.6173 2.64364 12.7972 2.90494Z" />
      </svg>
    )
  )
);
StarSolidIcon.displayName = "StarSolidIcon";
