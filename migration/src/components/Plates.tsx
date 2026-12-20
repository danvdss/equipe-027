// Ilustrações da Equipe 027, transcritas de viva.js para JSX.
export function WorkspaceArt() {
  return (
    <div className="v-art" aria-hidden="true">
      <div className="v-orbit"></div>
      <div className="v-orbit inner"></div>
      <div className="v-dots"></div>
      <div className="v-window">
        <div className="v-winbar">
          <span className="v-brand">
            <svg viewBox="0 0 44 44" aria-hidden="true">
              <path fill="#06a69d" d="M3 5h8c11 0 17 7 17 18v17h-6C9 40 3 31 3 21Z" />
              <path fill="#57dcc1" d="M41 5h-7C22 5 16 14 16 26v14h7c11 0 18-9 18-19Z" />
              <path fill="#007571" d="M22 9Q14 15 16 39h12Q30 16 22 9" />
            </svg>
            Equipe <b>027</b>
          </span>
          <i></i>
          <i></i>
          <i></i>
        </div>
        <div className="v-mock">
          <aside>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 10l9-7 9 7v10H3z M9 20v-7h6v7" />
            </svg>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              stroke="currentColor"
              strokeWidth="1.8"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 3h10l4 4v14H5z M9 10h5M9 14h6M9 17h4" />
            </svg>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 3h6 M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3 M7 15h10" />
            </svg>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 11a9 9 0 119 10 M3 4v7h7 M12 7v5l3 2" />
            </svg>
          </aside>
          <div>
            <b>Evolução geral</b>
            <div className="v-tabs">
              <b>Formulário</b> Texto
            </div>
            <div className="v-note">
              <strong>
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 3h10l4 4v14H5z M9 10h5M9 14h6M9 17h4" />
                </svg>{' '}
                Registro clínico
              </strong>
              <i></i>
              <i></i>
              <i></i>
            </div>
            <div className="v-chip">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                stroke="currentColor"
                strokeWidth="1.8"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 13l5 5L20 6" />
              </svg>{' '}
              Revisar evolução
            </div>
          </div>
        </div>
      </div>
      <div className="v-float v-f1">
        <em>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 3h6 M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3 M7 15h10" />
          </svg>
        </em>
        <span>
          Exames laboratoriais
          <small>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              stroke="currentColor"
              strokeWidth="1.8"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0" />
            </svg>{' '}
            Hemoglobina glicada
          </small>
        </span>
      </div>
      <div className="v-float v-f2">
        <em>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            stroke="currentColor"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 3h10l4 4v14H5z M9 10h5M9 14h6M9 17h4" />
          </svg>
        </em>
        <span>
          Receituário<small>Duas vias · A4</small>
        </span>
      </div>
      <div className="v-float v-f3">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          stroke="currentColor"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 12h5l3-8 4 16 3-8h5" />
        </svg>
      </div>
    </div>
  )
}
export const plates = {
  general: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <g transform="rotate(-9 52 48)">
        <rect x="17" y="12" width="57" height="70" rx="7" fill="#61d9bc" />
        <rect x="22" y="17" width="47" height="59" rx="3" fill="#eef8f6" />
        <rect x="32" y="8" width="27" height="13" rx="4" fill="#345268" />
        <path d="M39 14h12" fill="none" stroke="#eef8f6" strokeWidth="2" />
        <path d="M32 30h18" fill="none" stroke="#138675" strokeWidth="4" />
        <path
          d="M32 41h26M32 48h21M32 55h25M32 62h12"
          fill="none"
          stroke="#345268"
          strokeWidth="2.4"
        />
      </g>
      <g className="part write">
        <g transform="rotate(35 52 48)">
          <rect x="69" y="9" width="10" height="53" rx="3" fill="#ffbf68" />
          <path
            d="M69 18h10M69 55h10M69 61l5 12 5-12Z"
            fill="#eef8f6"
            stroke="#142b39"
            strokeWidth="2"
          />
          <path d="M74 72v-5M66 34V21h3" fill="none" stroke="#142b39" strokeWidth="2" />
        </g>
      </g>
    </svg>
  ),
  lab: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <g transform="rotate(-13 52 48)">
        <rect x="19" y="23" width="18" height="55" rx="9" fill="#eef8f6" />
        <rect x="22" y="47" width="12" height="28" rx="6" fill="#77c4f5" />
        <path d="M22 53v-7h12v7" fill="#77c4f5" stroke="none" strokeWidth="2" />
        <rect x="17" y="19" width="22" height="12" rx="3" fill="#77c4f5" />
        <path d="M23 37h5m-5 5h3" fill="none" stroke="#142b39" strokeWidth="2" />
      </g>
      <g transform="rotate(7 52 48)">
        <rect x="43" y="13" width="18" height="55" rx="9" fill="#eef8f6" />
        <rect x="46" y="37" width="12" height="28" rx="6" fill="#61d9bc" />
        <path d="M46 43v-7h12v7" fill="#61d9bc" stroke="none" strokeWidth="2" />
        <rect x="41" y="9" width="22" height="12" rx="3" fill="#61d9bc" />
        <path d="M47 27h5m-5 5h3" fill="none" stroke="#142b39" strokeWidth="2" />
      </g>
      <g className="part tilt">
        <g transform="rotate(18 52 48)">
          <rect x="65" y="17" width="18" height="55" rx="9" fill="#eef8f6" />
          <rect x="68" y="41" width="12" height="28" rx="6" fill="#ff897f" />
          <path d="M68 47v-7h12v7" fill="#ff897f" stroke="none" strokeWidth="2" />
          <rect x="63" y="13" width="22" height="12" rx="3" fill="#ff897f" />
          <path d="M69 31h5m-5 5h3" fill="none" stroke="#142b39" strokeWidth="2" />
        </g>
      </g>
      <rect x="12" y="49" width="80" height="9" rx="3" fill="#bbd4da" />
      <rect x="17" y="58" width="7" height="21" rx="1" fill="#345268" />
      <rect x="80" y="58" width="7" height="21" rx="1" fill="#345268" />
      <rect x="12" y="77" width="80" height="6" rx="2" fill="#77c4f5" />
    </svg>
  ),
  ot: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <path
        d="M17 52l16 -8 16 8v20l-16 8 -16 -8Z"
        fill="#61d9bc"
        stroke="#142b39"
        strokeWidth="2"
      />
      <path d="M17 52l16 8 16 -8m-16 8v20" fill="none" stroke="#142b39" strokeWidth="2" />
      <path d="M33 60l16 -8v20l-16 8Z" fill="#18284035" stroke="#142b39" strokeWidth="2" />
      <path
        d="M51 52l16 -8 16 8v20l-16 8 -16 -8Z"
        fill="#bbadff"
        stroke="#142b39"
        strokeWidth="2"
      />
      <path d="M51 52l16 8 16 -8m-16 8v20" fill="none" stroke="#142b39" strokeWidth="2" />
      <path d="M67 60l16 -8v20l-16 8Z" fill="#18284035" stroke="#142b39" strokeWidth="2" />
      <g className="part lift">
        <path
          d="M34 22l16 -8 16 8v20l-16 8 -16 -8Z"
          fill="#ffbf68"
          stroke="#142b39"
          strokeWidth="2"
        />
        <path d="M34 22l16 8 16 -8m-16 8v20" fill="none" stroke="#142b39" strokeWidth="2" />
        <path d="M50 30l16 -8v20l-16 8Z" fill="#18284035" stroke="#142b39" strokeWidth="2" />
      </g>
      <circle cx="30" cy="66" r="4" fill="#eef8f6" />
      <path d="M58 70l4 -7 4 10Z" fill="#eef8f6" stroke="#142b39" strokeWidth="2" />
    </svg>
  ),
  rx: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <g transform="rotate(-10 52 48)">
        <rect x="22" y="13" width="50" height="67" rx="5" fill="#bbd4da" />
        <rect x="19" y="10" width="50" height="67" rx="5" fill="#eef8f6" />
        <path
          d="M30 34V19h6a5 5 0 0 1 0 10h-6m6 0 12 10m-1 -10 -9 10"
          fill="none"
          stroke="#345268"
          strokeWidth="2.7"
        />
        <path
          d="M32 41h26M32 48h21M32 55h25M32 62h12"
          fill="none"
          stroke="#345268"
          strokeWidth="2.4"
        />
      </g>
      <g className="part tilt">
        <g transform="rotate(39 76 57)">
          <rect x="67" y="37" width="18" height="40" rx="9" fill="#eef8f6" />
          <path d="M67 57v-11a9 9 0 0 1 18 0v11Z" fill="#ffbf68" stroke="#142b39" strokeWidth="2" />
          <path d="M72 51v-4" fill="none" stroke="#eef8f6" strokeWidth="2.6" />
        </g>
      </g>
    </svg>
  ),
  renewal: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <g transform="rotate(-8 52 48)">
        <rect x="14" y="21" width="63" height="57" rx="7" fill="#eef8f6" />
        <rect x="14" y="17" width="63" height="17" rx="5" fill="#77c4f5" />
        <path d="M27 12v11m35 -11v11" fill="none" stroke="#345268" strokeWidth="5" />
        <path
          d="M26 45h5m9 0h5m9 0h5M26 56h5m9 0h5M26 67h5"
          fill="none"
          stroke="#345268"
          strokeWidth="4"
        />
      </g>
      <circle cx="73" cy="61" r="23" fill="#61d9bc" />
      <g className="part spin">
        <path
          d="M60 60a13 13 0 0 1 23 -7l3 5m0 -9v9h-9M86 64a13 13 0 0 1 -23 6l-3 -5m0 9v-9h9"
          fill="none"
          stroke="#142b39"
          strokeWidth="3"
        />
      </g>
    </svg>
  ),
  catalog: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <g transform="rotate(-8 52 48)">
        <rect x="18" y="22" width="48" height="58" rx="10" fill="#eef8f6" />
        <rect x="21" y="11" width="42" height="15" rx="4" fill="#ff897f" />
        <path
          d="M28 16v5m7 -5v5m7 -5v5m7 -5v5m7 -5v5"
          fill="none"
          stroke="#142b39"
          strokeWidth="2"
        />
        <rect x="18" y="39" width="48" height="22" rx="1" fill="#345268" />
        <path d="M35 50h14m-7 -7v14" fill="none" stroke="#eef8f6" strokeWidth="4" />
      </g>
      <g className="part lift">
        <g transform="rotate(32 78 60)">
          <rect x="69" y="40" width="18" height="40" rx="9" fill="#eef8f6" />
          <path d="M69 60v-11a9 9 0 0 1 18 0v11Z" fill="#ff897f" stroke="#142b39" strokeWidth="2" />
          <path d="M74 54v-4" fill="none" stroke="#eef8f6" strokeWidth="2.6" />
        </g>
      </g>
    </svg>
  ),
  has: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <path d="M45 52Q27 83 61 82T80 57" fill="none" stroke="#77c4f5" strokeWidth="4" />
      <circle cx="43" cy="38" r="31" fill="#345268" />
      <circle cx="43" cy="38" r="26" fill="#eef8f6" />
      <path d="M24 39a19 19 0 0 1 38 0" fill="none" stroke="#24868a" strokeWidth="4" />
      <path d="M56 24q6 6 6 15" fill="none" stroke="#ff897f" strokeWidth="4" />
      <g className="part needle">
        <path d="M43 38l9 -14" fill="none" stroke="#142b39" strokeWidth="3" />
      </g>
      <circle cx="43" cy="38" r="4" fill="#142b39" />
      <g transform="rotate(-24 81 50)">
        <rect x="70" y="31" width="21" height="36" rx="11" fill="#61d9bc" />
        <rect x="76" y="22" width="9" height="10" rx="2" fill="#bbd4da" />
      </g>
    </svg>
  ),
  dm: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <g transform="rotate(-11 52 48)">
        <rect x="39" y="63" width="14" height="22" rx="1" fill="#eef8f6" />
        <rect x="17" y="10" width="58" height="63" rx="15" fill="#77c4f5" />
        <rect x="24" y="18" width="44" height="31" rx="5" fill="#345268" />
        <path d="M29 35h7l5 -10 7 17 5 -10h9" fill="none" stroke="#61d9bc" strokeWidth="2.5" />
        <circle cx="46" cy="60" r="6" fill="#eef8f6" />
      </g>
      <g className="part pulse">
        <g transform="translate(78 62) scale(1.1)">
          <path
            d="M0 -17Q-14 -1 -14 5a14 14 0 0 0 28 0Q14 -1 0 -17Z"
            fill="#ff897f"
            stroke="#142b39"
            strokeWidth="2"
          />
          <path d="M-8 5q0 5 5 7" fill="none" stroke="#eef8f6" strokeWidth="3" />
        </g>
      </g>
    </svg>
  ),
  both: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <path
        d="M52 77 17 43C-2 19 30 0 52 24 75 0 106 20 87 43Z"
        fill="#ff897f"
        stroke="#142b39"
        strokeWidth="2"
      />
      <g className="part trace">
        <path
          d="M14 42h18l6 -11 10 24 9 -18 5 5h16"
          fill="none"
          stroke="#eef8f6"
          strokeWidth="3.6"
        />
      </g>
      <g transform="translate(79 63) scale(1.1)">
        <path
          d="M0 -17Q-14 -1 -14 5a14 14 0 0 0 28 0Q14 -1 0 -17Z"
          fill="#ff897f"
          stroke="#142b39"
          strokeWidth="2"
        />
        <path d="M-8 5q0 5 5 7" fill="none" stroke="#eef8f6" strokeWidth="3" />
      </g>
    </svg>
  ),
  prenatal: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <g transform="rotate(-8 52 48)">
        <rect x="14" y="14" width="68" height="62" rx="5" fill="#eef8f6" />
        <rect x="20" y="20" width="56" height="41" rx="3" fill="#345268" />
        <path
          d="M26 27Q49 48 70 27L59 53Q49 59 37 53Z"
          fill="#bbadff"
          stroke="#142b39"
          strokeWidth="2"
        />
        <path d="M23 67h18m5 0h8" fill="none" stroke="#142b39" strokeWidth="2" />
      </g>
      <g className="part pulse">
        <g transform="rotate(10 76 64)">
          <path
            d="M76 82 59 65C48 51 66 40 76 54 86 40 103 51 93 65Z"
            fill="#ff897f"
            stroke="#142b39"
            strokeWidth="2"
          />
        </g>
      </g>
    </svg>
  ),
  child: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <g transform="rotate(-11 52 48)">
        <rect x="19" y="8" width="24" height="72" rx="4" fill="#ffbf68" />
        <path
          d="M20 17h11m-11 8h6m-6 8h11m-11 8h6m-6 8h11m-11 8h6m-6 8h11"
          fill="none"
          stroke="#142b39"
          strokeWidth="2"
        />
      </g>
      <rect x="40" y="68" width="49" height="11" rx="5" fill="#61d9bc" />
      <rect x="44" y="55" width="41" height="12" rx="6" fill="#77c4f5" />
      <rect x="49" y="42" width="31" height="12" rx="6" fill="#ff897f" />
      <g className="part lift">
        <circle cx="64" cy="29" r="12" fill="#ffbf68" />
      </g>
    </svg>
  ),
  cervical: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <path
        d="M37 23C92 7 104 74 53 74H35v-9h18C89 65 81 22 42 34Z"
        fill="#77c4f5"
        stroke="#142b39"
        strokeWidth="2"
      />
      <rect x="18" y="72" width="70" height="10" rx="4" fill="#bbd4da" />
      <rect x="15" y="55" width="44" height="6" rx="2" fill="#345268" />
      <g transform="rotate(31 32 32)">
        <rect x="26" y="7" width="12" height="13" rx="2" fill="#345268" />
        <rect x="22" y="17" width="20" height="28" rx="3" fill="#eef8f6" />
        <rect x="27" y="45" width="10" height="8" rx="1" fill="#61d9bc" />
      </g>
      <circle cx="68" cy="39" r="12" fill="#345268" />
      <g className="part spin">
        <path d="M68 31v16m-8 -8h16" fill="none" stroke="#eef8f6" strokeWidth="3" />
      </g>
    </svg>
  ),
  diu: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <g transform="rotate(9 52 48)">
        <path
          d="M49 62q-1 14 -12 20m18 -20q1 14 12 20"
          fill="none"
          stroke="#77c4f5"
          strokeWidth="2.5"
        />
        <g className="part tilt">
          <path
            d="M19 25Q21 10 52 18 84 10 85 25L80 29Q74 20 57 25V65H47V25Q30 20 24 29Z"
            fill="#eef8f6"
            stroke="#142b39"
            strokeWidth="2"
          />
          <rect x="46" y="31" width="14" height="30" rx="2" fill="#ffbf68" />
          <path d="M47 33h12" fill="none" stroke="#142b39" strokeWidth="1.5" />
          <path d="M47 37h12" fill="none" stroke="#142b39" strokeWidth="1.5" />
          <path d="M47 41h12" fill="none" stroke="#142b39" strokeWidth="1.5" />
          <path d="M47 45h12" fill="none" stroke="#142b39" strokeWidth="1.5" />
          <path d="M47 49h12" fill="none" stroke="#142b39" strokeWidth="1.5" />
          <path d="M47 53h12" fill="none" stroke="#142b39" strokeWidth="1.5" />
          <path d="M47 57h12" fill="none" stroke="#142b39" strokeWidth="1.5" />
        </g>
      </g>
    </svg>
  ),
  implante: (
    <svg
      viewBox="0 0 104 94"
      fill="none"
      stroke="#142b39"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      focusable="false"
    >
      <ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none" />
      <g transform="rotate(-28 52 48)">
        <rect x="11" y="24" width="82" height="43" rx="8" fill="#bbd4da" />
        <rect x="11" y="20" width="82" height="43" rx="8" fill="#eef8f6" />
        <rect x="17" y="26" width="70" height="30" rx="6" fill="#61d9bc" />
        <g className="part slide">
          <rect x="23" y="37" width="58" height="8" rx="4" fill="#eef8f6" />
        </g>
      </g>
    </svg>
  ),
}
