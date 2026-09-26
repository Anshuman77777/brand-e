$p = Join-Path $PSScriptRoot 'src\index.css'
$c = Get-Content -LiteralPath $p -Raw

# residual light shadows / borders
$c = $c.Replace('inset -1px 0 0 rgba(255, 255, 255, 0.24)', 'inset -1px 0 0 rgba(255, 255, 255, 0.05)')
$c = $c.Replace('box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8);', 'box-shadow: 0 15px 45px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.06);')
$c = $c.Replace('inset 0 1px 0 rgba(255, 255, 255, 0.8);', 'inset 0 1px 0 rgba(255, 255, 255, 0.06);')
$c = $c.Replace('inset 0 1px 0 rgba(255,255,255,0.8)', 'inset 0 1px 0 rgba(255,255,255,0.06)')
$c = $c.Replace('box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05)', 'box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25)')
$c = $c.Replace('box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08)', 'box-shadow: 0 15px 45px rgba(0, 0, 0, 0.28)')
$c = $c.Replace('box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08)', 'box-shadow: 0 15px 45px rgba(0, 0, 0, 0.28)')
$c = $c.Replace('box-shadow: 0 12px 40px rgba(0, 0, 0, 0.10)', 'box-shadow: 0 16px 48px rgba(0, 0, 0, 0.35)')
$c = $c.Replace('box-shadow: 0 16px 48px rgba(0, 0, 0, 0.12)', 'box-shadow: 0 24px 70px rgba(0, 0, 0, 0.40)')
$c = $c.Replace('rgba(20,24,56,0.06)', 'rgba(0,0,0,0.25)')
$c = $c.Replace('rgba(18,22,52,0.06)', 'rgba(0,0,0,0.25)')
$c = $c.Replace('rgba(18,22,52,0.04)', 'rgba(0,0,0,0.25)')
$c = $c.Replace('rgba(18,22,52,0.08)', 'rgba(0,0,0,0.25)')
$c = $c.Replace('rgba(30,41,59,0.06)', 'rgba(0,0,0,0.25)')
$c = $c.Replace('rgba(30,41,59,0.08)', 'rgba(0,0,0,0.25)')
$c = $c.Replace('rgba(30, 41, 59, 0.05)', 'rgba(0, 0, 0, 0.25)')
$c = $c.Replace('rgba(30, 41, 59, 0.06)', 'rgba(0, 0, 0, 0.25)')
$c = $c.Replace('rgba(30, 41, 59, 0.08)', 'rgba(0, 0, 0, 0.25)')
$c = $c.Replace('rgba(30,41,59,0.10)', 'rgba(0,0,0,0.30)')
$c = $c.Replace('rgba(30, 41, 59, 0.10)', 'rgba(0, 0, 0, 0.30)')
$c = $c.Replace('rgba(30,41,59,0.12)', 'rgba(0,0,0,0.35)')
$c = $c.Replace('rgba(30, 41, 59, 0.12)', 'rgba(0, 0, 0, 0.35)')
$c = $c.Replace('rgba(20, 24, 56, 0.16)', 'rgba(0, 0, 0, 0.40)')
$c = $c.Replace('rgba(90, 70, 200, 0.18)', 'rgba(124, 58, 237, 0.25)')
$c = $c.Replace('rgba(90,70,200,0.18)', 'rgba(124,58,237,0.25)')
$c = $c.Replace('box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05)', 'box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25)')
$c = $c.Replace('box-shadow: 0 6px 18px rgba(0, 0, 0, 0.10)', 'box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28)')
$c = $c.Replace('20px 0 56px rgba(0, 0, 0, 0.12)', '20px 0 56px rgba(0, 0, 0, 0.45)')
$c = $c.Replace('box-shadow: 0 12px 28px -20px rgba(0, 0, 0, 0.35)', 'box-shadow: 0 12px 28px -20px rgba(0, 0, 0, 0.55)')
$c = $c.Replace('inset 0 1px 0 rgba(255,255,255,0.9), 0 2px 8px rgba(30,41,59,0.08)', 'inset 0 1px 0 rgba(255,255,255,0.08), 0 2px 8px rgba(0,0,0,0.25)')
$c = $c.Replace('rgba(255,255,255,0.55) 48%', 'rgba(255,255,255,0.22) 48%')
$c = $c.Replace('inset 0 1px 0 rgba(255, 255, 255, 0.40)', 'inset 0 1px 0 rgba(255, 255, 255, 0.14)')
$c = $c.Replace('inset 0 1px 0 rgba(255, 255, 255, 0.45)', 'inset 0 1px 0 rgba(255, 255, 255, 0.14)')
$c = $c.Replace('inset 0 1px 0 rgba(255,255,255,0.40)', 'inset 0 1px 0 rgba(255,255,255,0.14)')
$c = $c.Replace('inset 0 1px 0 rgba(255,255,255,0.45)', 'inset 0 1px 0 rgba(255,255,255,0.14)')

# residual lavender/white gradient stops
$c = $c -replace 'rgba\(244, ?240, ?255, ?0\.\d+\)', 'rgba(139, 92, 246, 0.08)'
$c = $c -replace 'rgba\(248, ?249, ?255, ?0\.\d+\)', 'rgba(255, 255, 255, 0.04)'
$c = $c -replace 'rgba\(250, ?250, ?255, ?0\.\d+\)', 'rgba(255, 255, 255, 0.03)'
$c = $c -replace 'rgba\(240, ?236, ?255, ?0\.\d+\)', 'rgba(139, 92, 246, 0.10)'

# glass-panel-strong residual white base shadow
$c = $c.Replace('box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8);', 'box-shadow: 0 15px 45px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.06);')

$remap = @'

/* =========================================================
   Dark theme utility remaps
   Overrides light Tailwind classes used in JSX markup
   ========================================================= */
.text-slate-900,
.text-slate-800 { color: #F8FAFC !important; }
.text-slate-700,
.text-slate-600 { color: #D1CADF !important; }
.text-slate-500 { color: #A49AB8 !important; }
.text-slate-400,
.text-slate-300 { color: #756A89 !important; }
.text-slate-200,
.text-slate-100 { color: #A49AB8 !important; }

.bg-white,
.bg-white\/90,
.bg-white\/85,
.bg-white\/80,
.bg-white\/75,
.bg-white\/72,
.bg-white\/70,
.bg-white\/65,
.bg-white\/60,
.bg-white\/55,
.bg-white\/50,
.bg-white\/45,
.bg-white\/40,
.bg-white\/35,
.bg-white\/30,
.bg-white\/25,
.bg-white\/22,
.bg-white\/20,
.bg-white\/15,
.bg-white\/10,
.bg-white\/5,
.from-white\/55,
.to-white\/35,
.from-white\/70,
.to-white\/40 {
  background-color: rgba(255, 255, 255, 0.05) !important;
}
.bg-white\/90.rounded-full,
.bg-white\/72.rounded-full,
.bg-white\/70.rounded-full,
.bg-white\/80.rounded-full {
  background-color: rgba(255, 255, 255, 0.08) !important;
}
.hover\:bg-white\/80:hover,
.hover\:bg-white\/70:hover,
.hover\:bg-white\/60:hover,
.hover\:bg-white\/55:hover,
.hover\:bg-white\/45:hover,
.hover\:bg-white\/40:hover,
.hover\:bg-white\/30:hover,
.hover\:bg-white\/20:hover {
  background-color: rgba(139, 92, 246, 0.14) !important;
}
.focus-within\:bg-white:focus-within {
  background-color: rgba(255, 255, 255, 0.07) !important;
}
.hover\:bg-white\/55\/70:hover {
  background-color: rgba(139, 92, 246, 0.12) !important;
}
.bg-white.px-6,
.bg-white.px-4,
.bg-white.pt-,
.bg-white {
  background-color: rgba(18, 9, 34, 0.92) !important;
}
.border-white,
.border-white\/90,
.border-white\/85,
.border-white\/80,
.border-white\/75,
.border-white\/70,
.border-white\/65,
.border-white\/60,
.border-white\/55,
.border-white\/50,
.border-white\/45,
.border-white\/40,
.border-white\/35,
.border-white\/30,
.hover\:border-white\/75:hover,
.hover\:border-violet-300\/60:hover,
.hover\:border-violet-300:hover {
  border-color: rgba(255, 255, 255, 0.12) !important;
}
.divide-slate-100 > * + * {
  border-color: rgba(255, 255, 255, 0.07) !important;
}
.border-slate-200,
.border-slate-100,
.border-slate-50,
.border-b.border-slate-200,
.border-t.border-slate-200 {
  border-color: rgba(255, 255, 255, 0.10) !important;
}
.bg-slate-50,
.bg-slate-100,
.bg-slate-200 {
  background-color: rgba(255, 255, 255, 0.05) !important;
}
.hover\:bg-slate-100:hover,
.hover\:bg-slate-50:hover {
  background-color: rgba(139, 92, 246, 0.12) !important;
}
.bg-slate-900\/20,
.bg-slate-950\/50,
.bg-slate-950\/40,
.bg-slate-950\/30 {
  background-color: rgba(4, 2, 10, 0.72) !important;
}
.placeholder\:text-slate-400::placeholder,
input::placeholder,
textarea::placeholder {
  color: #756A89 !important;
}
.text-white { color: #FFFFFF !important; }
.bg-violet-50,
.bg-violet-100,
.hover\:bg-violet-50\/80:hover,
.hover\:bg-violet-50\/30:hover,
.bg-violet-50\/50,
.bg-violet-50\/60 {
  background-color: rgba(124, 58, 237, 0.15) !important;
}
.border-violet-100,
.border-violet-200,
.border-violet-200\/50,
.border-violet-300\/60 {
  border-color: rgba(139, 92, 246, 0.30) !important;
}
.text-violet-600,
.text-violet-700,
.text-violet-800 { color: #C4B5FD !important; }
.text-violet-500,
.hover\:text-violet-700:hover,
.hover\:text-violet-800:hover,
.hover\:text-violet-600:hover { color: #A855F7 !important; }
.bg-emerald-50,
.bg-emerald-100,
.bg-emerald-50\/70 {
  background-color: rgba(16, 185, 129, 0.14) !important;
}
.border-emerald-100,
.border-emerald-200,
.border-emerald-200\/50,
.border-emerald-200\/60,
.border-emerald-200\/70 {
  border-color: rgba(16, 185, 129, 0.30) !important;
}
.text-emerald-600,
.text-emerald-700,
.text-emerald-800 { color: #34D399 !important; }
.bg-amber-50,
.bg-amber-100,
.bg-amber-50\/70 {
  background-color: rgba(245, 158, 11, 0.14) !important;
}
.border-amber-100,
.border-amber-200,
.border-amber-200\/70 {
  border-color: rgba(245, 158, 11, 0.30) !important;
}
.text-amber-600,
.text-amber-700,
.text-amber-800 { color: #FBBF24 !important; }
.bg-red-50,
.bg-red-100,
.bg-red-50\/70,
.bg-red-50\/30 {
  background-color: rgba(239, 68, 68, 0.14) !important;
}
.border-red-100,
.border-red-200,
.border-red-200\/70 {
  border-color: rgba(239, 68, 68, 0.30) !important;
}
.text-red-600,
.text-red-700 { color: #F87171 !important; }
.bg-blue-50,
.bg-blue-100 {
  background-color: rgba(99, 102, 241, 0.14) !important;
}
.border-blue-100,
.border-blue-200\/70,
.\!border-blue-200\/70 {
  border-color: rgba(99, 102, 241, 0.30) !important;
}
.text-blue-600,
.text-blue-700 { color: #818CF8 !important; }
.\!border-emerald-200\/70 { border-color: rgba(16, 185, 129, 0.30) !important; }
.\!border-amber-200\/70 { border-color: rgba(245, 158, 11, 0.30) !important; }
.\!border-red-200\/70 { border-color: rgba(239, 68, 68, 0.30) !important; }
.\!border-blue-200\/70 { border-color: rgba(99, 102, 241, 0.30) !important; }

/* white hairlines / dividers inside glass */
.h-px.bg-white\/55,
.h-px.bg-white\/60,
.bg-white\/60.h-px {
  background-color: rgba(255, 255, 255, 0.10) !important;
}
.bg-white\/60 {
  background-color: rgba(255, 255, 255, 0.06) !important;
}
.bg-white\/65 {
  background-color: rgba(255, 255, 255, 0.06) !important;
}

/* chart secondary strokes for dark */
.recharts-cartesian-axis-line,
.recharts-cartesian-axis-tick-line {
  stroke: rgba(255, 255, 255, 0.08) !important;
}
.recharts-text { fill: #A49AB8 !important; }
.recharts-default-tooltip {
  background: rgba(20, 10, 38, 0.94) !important;
  border: 1px solid rgba(255, 255, 255, 0.10) !important;
  border-radius: 12px !important;
  color: #F8FAFC !important;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.35) !important;
}
.recharts-tooltip-label { color: #C4B5FD !important; }
.recharts-surface { overflow: visible; }

/* selection */
::selection {
  background: rgba(124, 58, 237, 0.45);
  color: #FFFFFF;
}

/* daisyUI dark theme surface safety */
.card,
.modal-box,
.dropdown-content,
.menu {
  background-color: rgba(18, 9, 34, 0.92) !important;
  color: #F8FAFC !important;
  border-color: rgba(255, 255, 255, 0.10) !important;
}
.modal-backdrop {
  background-color: rgba(4, 2, 10, 0.72) !important;
}
'@

if ($c -notmatch 'Dark theme utility remaps') {
  $c = $c + $remap
}

Set-Content -LiteralPath $p -Value $c -NoNewline
Write-Output ('len=' + $c.Length)
foreach ($f in @('inset 0 1px 0 rgba(255, 255, 255, 0.8)', 'rgba(244, 240, 255', 'box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08)', 'rgba(30,41,59,0.06)', '#6D5CE7')) {
  $n = ([regex]::Matches($c, [regex]::Escape($f))).Count
  Write-Output ($f + ' => ' + $n)
}
