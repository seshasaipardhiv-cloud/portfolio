/**
 * Bespoke dark SVG architectural blueprint for ParkWise Smart
 * depicting verified controllers, persistence, OAuth2, Razorpay, Mail, and IoT hardware telemetry.
 */
export function ParkWiseDiagram() {
  const nodes = [
    { x: 26, y: 52, w: 150, h: 66, tag: 'CLIENT & AUTH', title: 'OAuth2 + Security', sub: 'AuthController · CORS', color: '#c4b5fd' },
    { x: 26, y: 170, w: 150, h: 66, tag: 'IOT DEVICE', title: 'Hardware Telemetry', sub: 'HardwareController', color: '#6ee7d8' },
    { x: 238, y: 96, w: 204, h: 98, tag: 'CORE API · JDK 17', title: 'Spring Boot 3.2.5', sub: 'Location · Request · User\nDocker · Eclipse Temurin', color: '#e5c98b' },
    { x: 506, y: 34, w: 168, h: 62, tag: 'PERSISTENCE', title: 'MySQL + JPA', sub: 'Hibernate Repositories', color: '#93c5fd' },
    { x: 506, y: 114, w: 168, h: 62, tag: 'PAYMENTS', title: 'Razorpay SDK', sub: 'v1.4.3 · PaymentService', color: '#e5c98b' },
    { x: 506, y: 194, w: 168, h: 62, tag: 'NOTIFICATIONS', title: 'Spring Mail', sub: 'EmailService · Status', color: '#6ee7d8' },
  ];

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 16,
        overflow: 'hidden',
        background: 'radial-gradient(90% 90% at 50% 45%, #16182c 0%, #090c14 100%)',
        border: '1px solid rgba(255,255,255,0.12)',
        padding: 16,
      }}
    >
      <svg
        viewBox="0 0 700 290"
        role="img"
        aria-label="ParkWise Smart architecture connecting OAuth2 clients and IoT hardware telemetry to Spring Boot 3.2.5, MySQL JPA, Razorpay payments, and Spring Mail"
        style={{ width: '100%', height: 'auto', display: 'block' }}
      >
        <defs>
          <pattern id="pw-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="700" height="290" fill="url(#pw-grid)" rx="12" />

        {/* Connectors */}
        <g stroke="rgba(229, 201, 139, 0.45)" strokeWidth="1.6" fill="none" strokeDasharray="4 4">
          <path d="M 176 85 C 208 85, 206 130, 238 130" />
          <path d="M 176 203 C 208 203, 206 162, 238 162" />
          <path d="M 442 126 C 474 126, 474 65, 506 65" />
          <path d="M 442 145 L 506 145" />
          <path d="M 442 166 C 474 166, 474 225, 506 225" />
        </g>

        {/* Nodes */}
        {nodes.map((n) => (
          <g key={n.title} transform={`translate(${n.x}, ${n.y})`}>
            <rect
              width={n.w}
              height={n.h}
              rx="12"
              fill="rgba(14, 18, 28, 0.92)"
              stroke={n.color}
              strokeOpacity="0.48"
              strokeWidth="1.2"
            />
            <text
              x="14"
              y="22"
              fill={n.color}
              fontFamily="JetBrains Mono, monospace"
              fontSize="9.5"
              fontWeight="600"
              letterSpacing="0.08em"
            >
              {n.tag}
            </text>
            <text
              x="14"
              y="42"
              fill="#f5f2eb"
              fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
              fontSize="13.5"
              fontWeight="700"
            >
              {n.title}
            </text>
            {n.sub.split('\n').map((line, idx) => (
              <text
                key={line}
                x="14"
                y={58 + idx * 14}
                fill="#9aa6b8"
                fontFamily="JetBrains Mono, monospace"
                fontSize="9.5"
              >
                {line}
              </text>
            ))}
          </g>
        ))}

        {/* Footer badge */}
        <text
          x="350"
          y="274"
          textAnchor="middle"
          fill="#8c98ab"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
          letterSpacing="0.06em"
        >
          MAVEN WRAPPER · DOCKERFILE · EXPOSE 8080 · PARKWISE-SMART
        </text>
      </svg>
    </div>
  );
}
