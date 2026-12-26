/**
 * Anime-inspired cel-shaded illustration of the Singapore Mess executive chef
 * standing front-and-center with arms crossed in a dark charcoal coat with
 * crimson & gold trim, illuminated by warm red rim lighting.
 */
export function ChefHeroArtwork({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 460 540"
      className={className}
      role="img"
      aria-label="Anime-inspired illustration of Singapore Mess executive chef standing with arms crossed"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id="chefHalo" cx="50%" cy="42%" r="50%">
          <stop offset="0%" stopColor="#b91c1c" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#580c14" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#120406" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="skinShade" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e5b38c" />
          <stop offset="55%" stopColor="#cb9067" />
          <stop offset="100%" stopColor="#9c6241" />
        </linearGradient>

        <linearGradient id="skinShadow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#9c6241" />
          <stop offset="100%" stopColor="#6c3d26" />
        </linearGradient>

        <linearGradient id="coatDark" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#2c2426" />
          <stop offset="50%" stopColor="#191315" />
          <stop offset="100%" stopColor="#0d090a" />
        </linearGradient>

        <linearGradient id="coatFold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3c2c2f" />
          <stop offset="100%" stopColor="#140d0f" />
        </linearGradient>

        <linearGradient id="crimsonTrim" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7f1d1d" />
          <stop offset="50%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>

        <linearGradient id="goldTrim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f3d69c" />
          <stop offset="55%" stopColor="#c9a46a" />
          <stop offset="100%" stopColor="#8a6432" />
        </linearGradient>

        <linearGradient id="hairGrad" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#261c1d" />
          <stop offset="60%" stopColor="#140d0e" />
          <stop offset="100%" stopColor="#080506" />
        </linearGradient>

        <linearGradient id="rimRed" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="bottomFade" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0e0506" stopOpacity="0" />
          <stop offset="72%" stopColor="#0e0506" stopOpacity="0" />
          <stop offset="100%" stopColor="#0e0506" stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Atmospheric crimson aura behind chef */}
      <circle cx="230" cy="230" r="215" fill="url(#chefHalo)" />

      {/* Subtle anime speed/aura rim lines */}
      <path
        d="M112 480 C118 330 142 225 182 155"
        stroke="#ef4444"
        strokeOpacity="0.22"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M348 480 C342 330 318 225 278 155"
        stroke="#c9a46a"
        strokeOpacity="0.22"
        strokeWidth="2"
        fill="none"
      />

      {/* Broad Shoulders & Torso (Double-breasted Chef Jacket) */}
      <path
        d="M84 520 L98 312 C102 276 132 252 178 242 L230 236 L282 242 C328 252 358 276 362 312 L376 520 Z"
        fill="url(#coatDark)"
      />
      {/* Left & Right red rim light edges on shoulders */}
      <path
        d="M98 312 C102 276 132 252 178 242"
        stroke="#ef4444"
        strokeWidth="3"
        strokeOpacity="0.65"
        fill="none"
      />
      <path
        d="M362 312 C358 276 328 252 282 242"
        stroke="#f59e0b"
        strokeWidth="2.5"
        strokeOpacity="0.5"
        fill="none"
      />

      {/* Neck & Collarbones */}
      <path
        d="M198 194 L198 258 L230 282 L262 258 L262 194 Z"
        fill="url(#skinShade)"
      />
      <path d="M198 198 C216 218 244 218 262 198 L262 220 C240 232 220 232 198 220 Z" fill="url(#skinShadow)" opacity="0.7" />

      {/* Mandarin Chef Collar with Crimson & Gold Piping */}
      <path
        d="M180 238 L200 220 L230 256 L260 220 L280 238 L266 286 L230 302 L194 286 Z"
        fill="#140e10"
        stroke="url(#crimsonTrim)"
        strokeWidth="3"
      />
      <path
        d="M196 244 L230 278 L264 244"
        fill="none"
        stroke="url(#goldTrim)"
        strokeWidth="2.2"
      />

      {/* Double-Breasted Front Placket & Brass Buttons */}
      <path
        d="M230 278 L230 520"
        stroke="url(#crimsonTrim)"
        strokeWidth="3"
      />
      <circle cx="206" cy="312" r="4.5" fill="url(#goldTrim)" />
      <circle cx="254" cy="312" r="4.5" fill="url(#goldTrim)" />

      {/* Head & Sharp Anime Jawline */}
      <path
        d="M178 128 C178 86 202 68 230 68 C258 68 282 86 282 128 L280 162 C278 186 252 208 230 212 C208 208 182 186 180 162 Z"
        fill="url(#skinShade)"
      />
      {/* Left face cel shadow */}
      <path
        d="M179 130 L181 162 C183 185 207 207 230 211 L230 165 C206 164 192 146 188 124 Z"
        fill="#a36946"
        opacity="0.38"
      />

      {/* Ears */}
      <path d="M178 134 C168 134 168 158 179 162 Z" fill="#b97d56" />
      <path d="M282 134 C292 134 292 158 281 162 Z" fill="#cb9067" />

      {/* Confident Eyebrows & Focused Anime Eyes */}
      <path d="M192 124 L218 130" stroke="#181011" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M268 124 L242 130" stroke="#181011" strokeWidth="4.2" strokeLinecap="round" />

      {/* Left Eye */}
      <path d="M194 136 Q206 131 218 137 Q207 143 194 136 Z" fill="#fff7ed" />
      <circle cx="207" cy="136" r="4.4" fill="#1e1210" />
      <circle cx="208.5" cy="134.5" r="1.4" fill="#ffffff" />
      <path d="M193 135 Q206 130 219 136" stroke="#140c0d" strokeWidth="2.6" fill="none" strokeLinecap="round" />

      {/* Right Eye */}
      <path d="M266 136 Q254 131 242 137 Q253 143 266 136 Z" fill="#fff7ed" />
      <circle cx="253" cy="136" r="4.4" fill="#1e1210" />
      <circle cx="254.5" cy="134.5" r="1.4" fill="#ffffff" />
      <path d="M267 135 Q254 130 241 136" stroke="#140c0d" strokeWidth="2.6" fill="none" strokeLinecap="round" />

      {/* Nose & Calm Confident Expression + Groomed Beard/Stubble */}
      <path d="M230 136 L227 160 L234 162" stroke="#8f5838" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M216 177 Q230 183 245 176" stroke="#6f3e26" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* Subtle goatee / jawline shadow */}
      <path d="M214 192 Q230 206 246 192 Q230 198 214 192 Z" fill="#1b1212" opacity="0.72" />

      {/* Styled Anime Hair with Crimson Rim Highlight */}
      <path
        d="M170 138 C164 100 176 58 214 48 C248 38 286 58 292 104 C294 122 290 134 284 140 C282 114 270 96 254 88 C244 104 234 114 220 116 C216 102 212 94 202 88 C190 104 182 120 178 138 Z"
        fill="url(#hairGrad)"
      />
      {/* Dynamic swept hair strands */}
      <path d="M188 74 Q220 56 248 92" stroke="#452b2c" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M174 108 Q182 70 218 54" stroke="#ef4444" strokeOpacity="0.55" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M276 74 Q288 94 286 122" stroke="#f59e0b" strokeOpacity="0.4" strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* CROSSED ARMS (Confident Pose) */}
      {/* Upper Right Arm / Sleeve */}
      <path
        d="M358 308 L374 396 C376 416 358 430 336 426 L210 398 L216 346 L316 364 L314 316 Z"
        fill="url(#coatFold)"
        stroke="#0b0708"
        strokeWidth="2"
      />
      {/* Upper Left Arm / Sleeve crossing over front */}
      <path
        d="M102 308 L84 396 C82 418 100 434 126 432 L286 408 L280 352 L146 370 L148 318 Z"
        fill="url(#coatDark)"
        stroke="#0b0708"
        strokeWidth="2"
      />

      {/* Crimson & Gold Cuffs on Rolled Forearms */}
      <path
        d="M278 352 L292 350 L298 408 L284 410 Z"
        fill="url(#crimsonTrim)"
      />
      <path
        d="M142 368 L156 366 L152 426 L136 428 Z"
        fill="url(#crimsonTrim)"
      />

      {/* Left Hand tucked over Right Bicep */}
      <path
        d="M288 352 C308 350 322 362 320 380 C318 396 302 406 288 406 Z"
        fill="url(#skinShade)"
        stroke="#6c3d26"
        strokeWidth="1.5"
      />
      {/* Right Hand tucked under Left Arm */}
      <path
        d="M198 388 C184 388 176 398 182 410 C190 420 208 418 214 406 Z"
        fill="url(#skinShadow)"
      />

      {/* Subtle gold chest crest badge on Chef Coat */}
      <circle cx="294" cy="300" r="11" fill="#1c0d0f" stroke="url(#goldTrim)" strokeWidth="2" />
      <path d="M289 302 L294 294 L299 302 Z" fill="url(#goldTrim)" />

      {/* Arm crease highlights */}
      <path d="M126 392 Q204 378 276 362" stroke="#4f373a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M132 422 Q208 412 282 400" stroke="#ef4444" strokeOpacity="0.35" strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* Soft cinematic fade into dark hero floor */}
      <rect x="0" y="340" width="460" height="200" fill="url(#bottomFade)" />
    </svg>
  );
}
