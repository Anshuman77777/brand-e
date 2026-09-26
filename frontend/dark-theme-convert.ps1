$p = Join-Path $PSScriptRoot 'src\index.css'
$c = Get-Content -LiteralPath $p -Raw

function Rep([string]$a, [string]$b) {
  if ($a -and $b -and $a -ne $b) { $script:c = $script:c.Replace($a, $b) }
}

# ---- Phase A: multi-stop light surface gradients ----
Rep @'
linear-gradient(135deg, rgba(255, 255, 255, 0.50) 0%, rgba(255, 255, 255, 0.22) 52%, rgba(244, 240, 255, 0.34) 100%),
    rgba(255, 255, 255, 0.68)
'@ @'
linear-gradient(135deg, rgba(255,255,255,0.075), rgba(255,255,255,0.025)),
    rgba(32, 18, 58, 0.55)
'@

Rep @'
linear-gradient(135deg, rgba(255, 255, 255, 0.55) 0%, rgba(255, 255, 255, 0.28) 55%, rgba(244, 240, 255, 0.36) 100%),
    rgba(255, 255, 255, 0.68)
'@ @'
linear-gradient(135deg, rgba(255,255,255,0.075), rgba(255,255,255,0.025)),
    rgba(32, 18, 58, 0.55)
'@

Rep 'linear-gradient(165deg, rgba(255,255,255,0.66) 0%, rgba(255,255,255,0.36) 100%), var(--glass-bg-strong)' 'linear-gradient(165deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 100%), rgba(32,18,58,0.58)'
Rep 'linear-gradient(165deg, rgba(255,255,255,0.54) 0%, rgba(255,255,255,0.26) 100%), rgba(255,255,255,0.46)' 'linear-gradient(165deg, rgba(255,255,255,0.075) 0%, rgba(255,255,255,0.03) 100%), rgba(25,12,45,0.50)'
Rep 'linear-gradient(165deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.12) 100%), var(--glass-bg-subtle)' 'linear-gradient(165deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%), rgba(255,255,255,0.035)'
Rep 'linear-gradient(165deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.86) 100%)' 'linear-gradient(165deg, rgba(20,10,38,0.92) 0%, rgba(16,8,32,0.88) 100%)'
Rep @'
linear-gradient(165deg, rgba(255, 255, 255, 0.62) 0%, rgba(255, 255, 255, 0.34) 100%),
    rgba(255, 255, 255, 0.50)
'@ @'
linear-gradient(165deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%),
    rgba(20,10,38,0.55)
'@
Rep @'
linear-gradient(135deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0.03)),
    rgba(255, 255, 255, 0.72)
'@ @'
linear-gradient(135deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0.03)),
    rgba(255, 255, 255, 0.05)
'@
Rep @'
linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(49, 46, 129, 0.35)),
    rgba(255, 255, 255, 0.90)
'@ @'
linear-gradient(135deg, rgba(139, 92, 246, 0.12), rgba(124, 58, 237, 0.08)),
    rgba(255, 255, 255, 0.07)
'@
Rep 'background: rgba(255, 255, 255, 0.32);' 'background: rgba(255, 255, 255, 0.045);'
Rep '.btn-glass-ghost:hover { background: rgba(255, 255, 255, 0.70);' '.btn-glass-ghost:hover { background: rgba(139, 92, 246, 0.12);'
Rep 'background: linear-gradient(180deg, rgba(255,255,255,0.78), rgba(255, 236, 238, 0.68));' 'background: linear-gradient(180deg, rgba(239,68,68,0.16), rgba(239,68,68,0.08));'
Rep '.btn-glass-danger:hover { background: rgba(255, 236, 238, 0.94);' '.btn-glass-danger:hover { background: rgba(239, 68, 68, 0.24);'
Rep 'color: #d63b50;' 'color: #F87171;'
Rep '.logout-button:hover { background: rgba(255, 236, 238, 0.92); color: #d63b50;' '.logout-button:hover { background: rgba(239, 68, 68, 0.16); color: #F87171;'
Rep 'color: #080412; font-size: 13px; font-weight: 650;' 'color: #F8FAFC; font-size: 13px; font-weight: 650;'
Rep 'linear-gradient(180deg, #312E81 0%, #1B263A 100%);' 'linear-gradient(180deg, #4C1D95 0%, #1B1035 100%);'
Rep 'background: rgba(255, 255, 255, 0.90);' 'background: rgba(255, 255, 255, 0.07);'
Rep 'background: rgba(255, 255, 255, 0.78); border-color: rgba(124, 58, 237, 0.48);' 'background: rgba(255, 255, 255, 0.07); border-color: rgba(139, 92, 246, 0.55);'
Rep 'background-color: rgba(255,255,255,0.78);' 'background-color: rgba(255,255,255,0.07);'
Rep 'background: rgba(255, 255, 255, 0.80) !important;' 'background: rgba(255, 255, 255, 0.07) !important;'
Rep 'background: rgba(255,255,255,0.80);' 'background: rgba(255,255,255,0.07);'
Rep 'background: rgba(255, 255, 255, 0.92);' 'background: rgba(255, 255, 255, 0.08);'
Rep @'
linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.28) 100%),
    rgba(255, 255, 255, 0.68)
'@ @'
linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.025) 100%),
    rgba(255, 255, 255, 0.045)
'@
Rep '.tabs-glass button:hover { color: var(--text-primary); background: rgba(255, 255, 255, 0.65); }' '.tabs-glass button:hover { color: var(--text-primary); background: rgba(139, 92, 246, 0.12); }'
Rep @'
rgba(244, 246, 251, 0.98) 0%,
      rgba(244, 246, 251, 0.94) 78%,
      rgba(244, 246, 251, 0.88) 100%
'@ @'
rgba(13, 6, 26, 0.92) 0%,
      rgba(13, 6, 26, 0.88) 78%,
      rgba(13, 6, 26, 0.82) 100%
'@
Rep @'
rgba(255, 255, 255, 0.78) 16%,
    rgba(255, 255, 255, 0.78) 84%
'@ @'
rgba(255, 255, 255, 0.10) 16%,
    rgba(255, 255, 255, 0.10) 84%
'@
Rep @'
linear-gradient(165deg, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.26) 100%),
    var(--glass-bg)
'@ @'
linear-gradient(165deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.025) 100%),
    rgba(25,12,45,0.55)
'@
Rep @'
background: rgba(255, 255, 255, 0.48);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.65);
'@ @'
background: rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.10);
'@
Rep 'border-bottom: 1px solid rgba(255, 255, 255, 0.45); }' 'border-bottom: 1px solid rgba(255, 255, 255, 0.07); }'
Rep '.table-glass tbody tr:hover { background: rgba(255, 255, 255, 0.52); }' '.table-glass tbody tr:hover { background: rgba(139, 92, 246, 0.10); }'
Rep 'linear-gradient(135deg, rgba(255, 255, 255, 0.82), rgba(244, 240, 255, 0.68));' 'linear-gradient(135deg, rgba(255,255,255,0.075), rgba(255,255,255,0.025));'
Rep 'linear-gradient(135deg, rgba(255, 255, 255, 0.84), rgba(244, 240, 255, 0.72));' 'linear-gradient(135deg, rgba(255,255,255,0.085), rgba(255,255,255,0.03));'
Rep @'
linear-gradient(180deg, rgba(255, 255, 255, 0.70) 0%, rgba(255, 255, 255, 0.48) 55%, rgba(248, 249, 255, 0.56) 100%),
    var(--shell-bg)
'@ @'
rgba(12, 6, 26, 0.72),
    var(--shell-bg)
'@
Rep 'border-right: 1px solid rgba(255, 255, 255, 0.82);' 'border-right: 1px solid rgba(255, 255, 255, 0.08);'
Rep 'background: linear-gradient(180deg, rgba(255,255,255,0.88), rgba(255,255,255,0.55));' 'background: linear-gradient(180deg, rgba(139,92,246,0.14), rgba(255,255,255,0.04));'
Rep 'background: linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0.28));' 'background: linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.05));'
Rep 'background: rgba(255, 255, 255, 0.44); color: var(--text-muted);' 'background: rgba(255, 255, 255, 0.06); color: var(--text-muted);'
Rep @'
linear-gradient(180deg, rgba(255,255,255,0.45), rgba(255,255,255,0.10)),
    linear-gradient(135deg, #C4B5FD, #EAF0FF);
'@ @'
linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04)),
    linear-gradient(135deg, #7C3AED, #4C1D95);
'@
Rep 'color: var(--brand-violet-strong); font-weight: 700;' 'color: #F8FAFC; font-weight: 700;'
Rep @'
linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.55) 52%, rgba(255, 255, 255, 0.64) 100%),
    var(--shell-bg)
'@ @'
rgba(20, 10, 38, 0.62),
    var(--shell-bg)
'@
Rep @'
border: 1px solid rgba(255, 255, 255, 0.82);
  border-radius: 22px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8);
'@ @'
border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 22px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.08);
'@
Rep 'radial-gradient(720px 180px at 18% -50%, rgba(255,255,255,0.55), transparent 70%),' 'radial-gradient(720px 180px at 18% -50%, rgba(255,255,255,0.06), transparent 70%),'
Rep @'
background: linear-gradient(180deg, rgba(255,255,255,0.72), rgba(255,255,255,0.38));
  backdrop-filter: blur(20px) saturate(190%); -webkit-backdrop-filter: blur(20px) saturate(190%);
  color: var(--text-secondary); cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 1), 0 1px 2px rgba(18,22,52,0.04);
'@ @'
background: linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0.03));
  backdrop-filter: blur(20px) saturate(190%); -webkit-backdrop-filter: blur(20px) saturate(190%);
  color: var(--text-secondary); cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 1px 2px rgba(0,0,0,0.20);
'@
Rep @'
background: linear-gradient(180deg, rgba(255,255,255,0.98), rgba(255,255,255,0.68));
  color: var(--brand-violet); border-color: rgba(255, 255, 255, 0.98);
'@ @'
background: linear-gradient(180deg, rgba(139,92,246,0.16), rgba(255,255,255,0.05));
  color: var(--brand-violet); border-color: rgba(139, 92, 246, 0.40);
'@
Rep @'
background: linear-gradient(180deg, rgba(255,255,255,0.70), rgba(255,255,255,0.36));
  border: 1px solid var(--glass-border);
  backdrop-filter: blur(20px) saturate(190%); -webkit-backdrop-filter: blur(20px) saturate(190%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 1);
'@ @'
background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.03));
  border: 1px solid var(--glass-border);
  backdrop-filter: blur(20px) saturate(190%); -webkit-backdrop-filter: blur(20px) saturate(190%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
'@
Rep 'border: 2px solid rgba(255, 255, 255, 0.98); border-radius: 50%;' 'border: 2px solid rgba(20, 10, 38, 0.85); border-radius: 50%;'
Rep @'
background: linear-gradient(180deg, rgba(255,255,255,0.72), rgba(255,255,255,0.38));
  backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
  color: var(--text-secondary);
  box-shadow: inset 0 1px 0 rgba(255,255,255,1);
'@ @'
background: linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0.03));
  backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
  color: var(--text-secondary);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.08);
'@
Rep @'
linear-gradient(135deg, rgba(255,255,255,0.55), rgba(244,240,255,0.42)),
    rgba(255, 255, 255, 0.68);
  backdrop-filter: blur(24px) saturate(145%);
  -webkit-backdrop-filter: blur(24px) saturate(145%);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8);
  transition: transform var(--motion-card)
'@ @'
linear-gradient(145deg, rgba(32,18,58,0.72), rgba(15,8,29,0.62));
  backdrop-filter: blur(24px) saturate(150%);
  -webkit-backdrop-filter: blur(24px) saturate(150%);
  border: 1px solid rgba(255, 255, 255, 0.10);
  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  transition: transform var(--motion-card)
'@
Rep @'
background: linear-gradient(160deg, rgba(255,255,255,0.88), rgba(255,255,255,0.48));
  border: 1px solid rgba(255,255,255,0.9);
'@ @'
background: linear-gradient(160deg, rgba(124,58,237,0.15), rgba(139,92,246,0.08));
  border: 1px solid rgba(139, 92, 246, 0.22);
'@
Rep 'box-shadow: inset 0 1px 0 rgba(255,255,255,1), 0 4px 12px rgba(18,22,52,0.06);
  color: var(--brand-violet);' 'box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), 0 4px 12px rgba(0,0,0,0.22);
  color: #C4B5FD;'
Rep 'box-shadow: inset 0 1px 0 rgba(255,255,255,1), 0 8px 18px rgba(18,22,52,0.08);' 'box-shadow: inset 0 1px 0 rgba(255,255,255,0.10), 0 8px 18px rgba(0,0,0,0.28);'
Rep @'
background: linear-gradient(180deg, rgba(255,255,255,0.86), rgba(244,240,255,0.55));
  border: 1px solid rgba(255,255,255,0.9);
  box-shadow: inset 0 1px 0 rgba(255,255,255,1), 0 2px 8px rgba(30,41,59,0.06);
'@ @'
background: linear-gradient(180deg, rgba(255,255,255,0.07), rgba(139,92,246,0.06));
  border: 1px solid rgba(255,255,255,0.12);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), 0 2px 8px rgba(0,0,0,0.22);
'@
Rep @'
background: linear-gradient(165deg, rgba(255,255,255,0.94), rgba(255,255,255,0.84));
  backdrop-filter: blur(32px)
'@ @'
background: linear-gradient(165deg, rgba(20,10,38,0.92), rgba(14,7,28,0.88));
  backdrop-filter: blur(32px)
'@
Rep @'
border: 1px solid rgba(255,255,255,0.88);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.10);
'@ @'
border: 1px solid rgba(255,255,255,0.12);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.35);
'@
Rep @'
background: linear-gradient(165deg, rgba(255,255,255,0.94), rgba(255,255,255,0.82));
  backdrop-filter: blur(40px)
'@ @'
background: linear-gradient(165deg, rgba(18,9,34,0.94), rgba(12,6,24,0.90));
  backdrop-filter: blur(40px)
'@
Rep @'
border: 1px solid rgba(255,255,255,0.90);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.12);
'@ @'
border: 1px solid rgba(255,255,255,0.12);
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.40);
'@
Rep '.bg-glass-level-4 { background: rgba(255, 255, 255, 0.55) !important; }' '.bg-glass-level-4 { background: rgba(255, 255, 255, 0.07) !important; }'
Rep '.bg-glass-level-3 { background: rgba(255, 255, 255, 0.65) !important; }' '.bg-glass-level-3 { background: rgba(255, 255, 255, 0.05) !important; }'
Rep 'linear-gradient(165deg, rgba(255, 255, 255, 0.26) 0%, rgba(250, 250, 255, 0.08) 100%),' 'linear-gradient(165deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%),'
Rep 'box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.72), var(--glass-shadow-sm);' 'box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), var(--glass-shadow-sm);'
Rep 'inset 0 -1px 0 rgba(255,255,255,0.75), 0 1px 0 rgba(255,255,255,0.85)' 'inset 0 -1px 0 rgba(255,255,255,0.04), 0 1px 0 rgba(255,255,255,0.06)'
Rep '0 1px 0 rgba(255,255,255,0.85) !important;' '0 1px 0 rgba(255,255,255,0.06) !important;'
Rep '0 1px 0 rgba(255,255,255,0.85);' '0 1px 0 rgba(255,255,255,0.06);'
Rep 'inset 0 1px 0 rgba(255,255,255,1) !important;' 'inset 0 1px 0 rgba(255,255,255,0.08) !important;'
Rep 'inset 0 1px 0 rgba(255,255,255,1);' 'inset 0 1px 0 rgba(255,255,255,0.08);'
Rep 'border-color: rgba(255, 255, 255, 0.78);' 'border-color: rgba(139, 92, 246, 0.40);'
Rep 'border-color: rgba(255, 255, 255, 0.96);' 'border-color: rgba(139, 92, 246, 0.45);'
Rep '.glass-panel:hover { border-color: rgba(255, 255, 255, 0.78); }' '.glass-panel:hover { border-color: rgba(139, 92, 246, 0.40); }'
Rep '.stat-tile:hover { border-color: rgba(255, 255, 255, 0.78); }' '.stat-tile:hover { border-color: rgba(139, 92, 246, 0.40); }'
Rep @'
linear-gradient(165deg, rgba(255, 255, 255, 0.50) 0%, rgba(255, 255, 255, 0.28) 100%),
    rgba(255, 255, 255, 0.70) !important;
'@ @'
linear-gradient(145deg, rgba(32,18,58,0.72), rgba(15,8,29,0.62)) !important;
'@
Rep @'
border-color: rgba(255, 255, 255, 0.75) !important;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8) !important;
'@ @'
border-color: rgba(255, 255, 255, 0.10) !important;
  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
'@
Rep @'
linear-gradient(180deg, rgba(49, 46, 129, 0.04) 0%, rgba(255,255,255,0.30) 100%) !important;
  border-color: rgba(255, 255, 255, 0.75) !important;
'@ @'
linear-gradient(180deg, rgba(124,58,237,0.10) 0%, rgba(255,255,255,0.03) 100%) !important;
  border-color: rgba(255, 255, 255, 0.10) !important;
'@
Rep 'box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 0 rgba(255,255,255,0.8) !important;' 'box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.35), 0 1px 0 rgba(255,255,255,0.05) !important;'
Rep @'
linear-gradient(165deg, rgba(255, 255, 255, 0.34), rgba(255, 255, 255, 0.14)) !important;
  border-color: rgba(255, 255, 255, 0.60) !important;
'@ @'
linear-gradient(165deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02)) !important;
  border-color: rgba(255, 255, 255, 0.14) !important;
'@
Rep @'
radial-gradient(400px 260px at 50% -20%, rgba(255, 255, 255, 0.70), transparent 70%),
    linear-gradient(180deg, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0) 100%);
'@ @'
radial-gradient(400px 260px at 50% -20%, rgba(255, 255, 255, 0.06), transparent 70%),
    linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 100%);
'@
Rep @'
radial-gradient(400px 260px at 50% -20%, rgba(255, 255, 255, 0.75), transparent 72%),
    linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 100%);
'@ @'
radial-gradient(400px 260px at 50% -20%, rgba(255, 255, 255, 0.06), transparent 72%),
    linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 100%);
'@
Rep @'
radial-gradient(400px 260px at 50% -20%, rgba(255, 255, 255, 0.82), transparent 70%),
    linear-gradient(180deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0) 100%);
'@ @'
radial-gradient(400px 260px at 50% -20%, rgba(255, 255, 255, 0.06), transparent 70%),
    linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 100%);
'@
Rep @'
radial-gradient(400px 260px at 50% -20%, rgba(255, 255, 255, 0.85), transparent 70%),
    linear-gradient(180deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0) 100%);
'@ @'
radial-gradient(400px 260px at 50% -20%, rgba(255, 255, 255, 0.07), transparent 70%),
    linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 100%);
'@
Rep @'
linear-gradient(135deg, rgba(255,255,255,0.55), rgba(244,240,255,0.48));
  backdrop-filter: blur(24px) saturate(145%);
  -webkit-backdrop-filter: blur(24px) saturate(145%);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8);
'@ @'
linear-gradient(145deg, rgba(32,18,58,0.70), rgba(15,8,29,0.60));
  backdrop-filter: blur(24px) saturate(145%);
  -webkit-backdrop-filter: blur(24px) saturate(145%);
  border: 1px solid rgba(255, 255, 255, 0.10);
  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.06);
'@
Rep 'border-left: 1px solid rgba(255, 255, 255, 0.55);' 'border-left: 1px solid rgba(255, 255, 255, 0.08);'
Rep 'border-top: 1px solid rgba(255, 255, 255, 0.55); }' 'border-top: 1px solid rgba(255, 255, 255, 0.08); }'
Rep 'border-top: 1px solid rgba(255, 255, 255, 0.55);' 'border-top: 1px solid rgba(255, 255, 255, 0.08);'
Rep 'background: linear-gradient(180deg, rgba(255,255,255,0.45), rgba(255,255,255,0.12));' 'background: linear-gradient(180deg, rgba(139,92,246,0.12), rgba(255,255,255,0.03));'
Rep @'
linear-gradient(135deg, rgba(255,255,255,0.55), rgba(244,240,255,0.48)),
    rgba(255, 255, 255, 0.68);
  backdrop-filter: blur(24px) saturate(145%);
  -webkit-backdrop-filter: blur(24px) saturate(145%);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8);
}
.chart-glass::before
'@ @'
linear-gradient(145deg, rgba(32,18,58,0.72), rgba(15,8,29,0.62));
  backdrop-filter: blur(24px) saturate(150%);
  -webkit-backdrop-filter: blur(24px) saturate(150%);
  border: 1px solid rgba(255, 255, 255, 0.10);
  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}
.chart-glass::before
'@
Rep 'radial-gradient(480px 200px at 10% -10%, rgba(255,255,255,0.55), transparent 70%),' 'radial-gradient(480px 200px at 10% -10%, rgba(255,255,255,0.05), transparent 70%),'
Rep @'
radial-gradient(circle at 85% 10%, rgba(124, 58, 237, 0.14), transparent 35%),
    linear-gradient(135deg, rgba(255,255,255,0.82), rgba(244,240,255,0.68));
  backdrop-filter: blur(24px) saturate(145%);
  -webkit-backdrop-filter: blur(24px) saturate(145%);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8);
}
.studio-canvas::before
'@ @'
radial-gradient(circle at 85% 10%, rgba(124, 58, 237, 0.20), transparent 35%),
    linear-gradient(135deg, rgba(255,255,255,0.075), rgba(255,255,255,0.025));
  backdrop-filter: blur(24px) saturate(150%);
  -webkit-backdrop-filter: blur(24px) saturate(150%);
  border: 1px solid rgba(255, 255, 255, 0.10);
  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}
.studio-canvas::before
'@
Rep 'radial-gradient(420px 240px at 50% -10%, rgba(255,255,255,0.75), transparent 70%);' 'radial-gradient(420px 240px at 50% -10%, rgba(255,255,255,0.06), transparent 70%);'
Rep 'linear-gradient(90deg, transparent, rgba(255,255,255,0.90), transparent);' 'linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent);'
Rep 'linear-gradient(90deg, transparent, rgba(255,255,255,0.92), transparent);' 'linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent);'
Rep 'linear-gradient(90deg, transparent, rgba(255,255,255,0.95), transparent);' 'linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent);'
Rep 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.95), transparent);' 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.14), transparent);'
Rep 'linear-gradient(90deg, transparent, rgba(255,255,255,1), transparent);' 'linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent);'
Rep @'
background: linear-gradient(180deg, transparent, rgba(255,255,255,0.95) 30%, rgba(255,255,255,0.95) 70%, transparent);
  box-shadow: 1px 0 0 rgba(0, 0, 0, 0.04);
'@ @'
background: linear-gradient(180deg, transparent, rgba(255,255,255,0.14) 30%, rgba(255,255,255,0.14) 70%, transparent);
  box-shadow: 1px 0 0 rgba(255, 255, 255, 0.04);
'@
Rep '.border-glass\/30, [class*="border-glass/30"] { border-color: rgba(255, 255, 255, 0.55) !important; }' '.border-glass\/30, [class*="border-glass/30"] { border-color: rgba(255, 255, 255, 0.10) !important; }'
Rep @'
border-color: rgba(255, 255, 255, 0.55) !important;
}

/* violet-tinted
'@ @'
border-color: rgba(255, 255, 255, 0.10) !important;
}

/* violet-tinted
'@
Rep @'
linear-gradient(160deg, rgba(255,255,255,0.55), rgba(240, 236, 255, 0.55)) !important;
  border-color: rgba(255, 255, 255, 0.70) !important;
'@ @'
linear-gradient(160deg, rgba(124,58,237,0.16), rgba(99,102,241,0.08)) !important;
  border-color: rgba(139, 92, 246, 0.28) !important;
'@
Rep 'box-shadow: inset 0 1px 0 rgba(255,255,255,0.9), var(--glass-shadow-sm) !important;' 'box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), var(--glass-shadow-sm) !important;'
Rep @'
background: linear-gradient(160deg, rgba(255,255,255,0.60), rgba(223, 252, 239, 0.55)) !important;
  border-color: rgba(255,255,255,0.7) !important;
'@ @'
background: linear-gradient(160deg, rgba(16,185,129,0.16), rgba(16,185,129,0.06)) !important;
  border-color: rgba(16, 185, 129, 0.28) !important;
'@
Rep @'
background: linear-gradient(160deg, rgba(255,255,255,0.60), rgba(254, 243, 199, 0.55)) !important;
  border-color: rgba(255,255,255,0.7) !important;
'@ @'
background: linear-gradient(160deg, rgba(245,158,11,0.16), rgba(245,158,11,0.06)) !important;
  border-color: rgba(245, 158, 11, 0.28) !important;
'@
Rep @'
background: linear-gradient(160deg, rgba(255,255,255,0.60), rgba(254, 226, 226, 0.55)) !important;
  border-color: rgba(255,255,255,0.7) !important;
'@ @'
background: linear-gradient(160deg, rgba(239,68,68,0.16), rgba(239,68,68,0.06)) !important;
  border-color: rgba(239, 68, 68, 0.28) !important;
'@
Rep @'
background: linear-gradient(160deg, rgba(255,255,255,0.60), rgba(219, 234, 254, 0.55)) !important;
  border-color: rgba(255,255,255,0.7) !important;
'@ @'
background: linear-gradient(160deg, rgba(99,102,241,0.16), rgba(99,102,241,0.06)) !important;
  border-color: rgba(99, 102, 241, 0.28) !important;
'@
Rep @'
background: linear-gradient(160deg, rgba(255,255,255,0.95), rgba(236, 232, 255, 0.9));
  border: 1px solid rgba(255,255,255,0.95);
'@ @'
background: linear-gradient(160deg, rgba(124,58,237,0.22), rgba(139,92,246,0.12));
  border: 1px solid rgba(196, 181, 253, 0.28);
'@
Rep 'box-shadow: 0 2px 8px rgba(124, 58, 237, 0.16), inset 0 1px 0 rgba(255,255,255,1);' 'box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255,255,255,0.10);'
Rep @'
linear-gradient(160deg, rgba(255,255,255,0.85), rgba(255,255,255,0.28)),
    linear-gradient(135deg, rgba(124, 58, 237, 0.28), rgba(139, 92, 246, 0.18));
  border: 1px solid rgba(255,255,255,0.92);
'@ @'
linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03)),
    linear-gradient(135deg, rgba(124, 58, 237, 0.35), rgba(139, 92, 246, 0.18));
  border: 1px solid rgba(196, 181, 253, 0.30);
'@
Rep @'
inset 0 1px 0 rgba(255,255,255,1),
    inset 0 -10px 20px -14px rgba(124, 58, 237, 0.30);
'@ @'
inset 0 1px 0 rgba(255,255,255,0.12),
    inset 0 -10px 20px -14px rgba(124, 58, 237, 0.40);
'@
Rep @'
radial-gradient(480px 280px at 40% -18%, rgba(255, 255, 255, 0.85), transparent 72%),
    linear-gradient(135deg, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.14) 55%, rgba(244, 240, 255, 0.55) 100%);
'@ @'
radial-gradient(480px 280px at 40% -18%, rgba(255, 255, 255, 0.06), transparent 72%),
    linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 55%, rgba(139,92,246,0.08) 100%);
'@
Rep @'
linear-gradient(135deg, rgba(124, 58, 237, 0.20), rgba(139, 92, 246, 0.10)) !important;
  color: #A855F7 !important;
  font-weight: 680;
  border-color: rgba(124, 58, 237, 0.28) !important;
  box-shadow: 0 6px 20px rgba(124, 58, 237, 0.12) !important;
'@ @'
linear-gradient(135deg, rgba(124, 58, 237, 0.75), rgba(139, 92, 246, 0.42)) !important;
  color: #FFFFFF !important;
  font-weight: 680;
  border-color: rgba(196, 181, 253, 0.28) !important;
  box-shadow: 0 8px 30px rgba(124, 58, 237, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.16) !important;
'@
Rep @'
linear-gradient(135deg, rgba(124, 58, 237, 0.26), rgba(139, 92, 246, 0.14)) !important;
  color: #A855F7 !important;
'@ @'
linear-gradient(135deg, rgba(124, 58, 237, 0.82), rgba(139, 92, 246, 0.50)) !important;
  color: #FFFFFF !important;
'@
Rep @'
box-shadow: 0 4px 12px rgba(124, 58, 237, 0.14), inset 0 1px 0 rgba(255,255,255,0.65);
  color: #A855F7;
'@ @'
box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255,255,255,0.12);
  color: #FFFFFF;
'@
Rep '.nav-link-active .nav-icon { color: #A855F7; }' '.nav-link-active .nav-icon { color: #FFFFFF; }'
Rep @'
background: rgba(255,255,255,0.7);
  border-color: rgba(255,255,255,0.9);
  box-shadow: inset 0 1px 0 rgba(255,255,255,1);
'@ @'
background: rgba(139, 92, 246, 0.14);
  border-color: rgba(196, 181, 253, 0.28);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.10);
'@
Rep @'
color: var(--brand-navy);
  font-size: 13px; font-weight: 560;
'@ @'
color: #B8B1CC;
  font-size: 13px; font-weight: 560;
'@
Rep @'
color: var(--brand-navy); font-size: 13px; font-weight: 650;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.8);
'@ @'
color: #D1CADF; font-size: 13px; font-weight: 650;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.08);
'@
Rep @'
box-shadow: 0 6px 18px rgba(0, 0, 0, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.85);
  border-color: rgba(255, 255, 255, 0.16);
'@ @'
box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  border-color: rgba(139, 92, 246, 0.35);
'@
Rep @'
box-shadow:
    0 6px 18px rgba(124, 58, 237, 0.20),
    inset 0 1px 0 rgba(255, 255, 255, 0.40),
    inset 0 -1px 0 rgba(30, 10, 80, 0.18);
'@ @'
box-shadow:
    0 8px 25px rgba(124, 58, 237, 0.32),
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    inset 0 -1px 0 rgba(0, 0, 0, 0.20);
'@
Rep 'box-shadow: 0 8px 22px rgba(124, 58, 237, 0.28), inset 0 1px 0 rgba(255,255,255,0.48);' 'box-shadow: 0 10px 35px rgba(139, 92, 246, 0.40), inset 0 1px 0 rgba(255,255,255,0.18);'
Rep @'
border: 1px solid rgba(255, 255, 255, 0.35);
  background:
    linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 46%),
    linear-gradient(135deg, #7C3AED, #8B5CF6);
'@ @'
border: 1px solid rgba(255, 255, 255, 0.15);
  background:
    linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 46%),
    linear-gradient(135deg, #7C3AED, #8B5CF6);
'@
Rep @'
border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: var(--content-shadow);
'@ @'
border: 1px solid rgba(255, 255, 255, 0.10);
  box-shadow: var(--content-shadow);
'@
Rep @'
border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.glass-panel-subtle
'@ @'
border: 1px solid rgba(255, 255, 255, 0.10);
  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

.glass-panel-subtle
'@
Rep @'
border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: var(--glass-highlight), var(--glass-shadow-sm);
  position: relative;
'@ @'
border: 1px solid rgba(255, 255, 255, 0.10);
  box-shadow: var(--glass-highlight), var(--glass-shadow-sm);
  position: relative;
'@
Rep @'
border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8);
}
.hero-glass::before
'@ @'
border: 1px solid rgba(255, 255, 255, 0.10);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.08);
}
.hero-glass::before
'@
Rep @'
box-shadow: 0 24px 70px -28px rgba(124, 58, 237, 0.22), 0 12px 40px rgba(0, 0, 0, 0.08);
  border-color: rgba(255, 255, 255, 0.85);
'@ @'
box-shadow: 0 24px 70px -28px rgba(124, 58, 237, 0.35), 0 15px 45px rgba(0, 0, 0, 0.30);
  border-color: rgba(139, 92, 246, 0.30);
'@
Rep 'border: 1px solid rgba(255, 255, 255, 0.85);' 'border: 1px solid rgba(255, 255, 255, 0.10);'
Rep 'border-color: rgba(255, 255, 255, 0.85);' 'border-color: rgba(255, 255, 255, 0.12);'
Rep 'border: 1px solid rgba(255, 255, 255, 0.82);' 'border: 1px solid rgba(255, 255, 255, 0.10);'
Rep 'border: 1px solid rgba(255,255,255,0.9);' 'border: 1px solid rgba(255,255,255,0.12);'
Rep 'border: 1px solid rgba(255,255,255,0.92);' 'border: 1px solid rgba(255,255,255,0.14);'
Rep 'border: 1px solid rgba(255, 255, 255, 0.90);' 'border: 1px solid rgba(255, 255, 255, 0.12);'
Rep 'border-color: rgba(255, 255, 255, 0.90);' 'border-color: rgba(255, 255, 255, 0.14);'
Rep 'border-color: rgba(255,255,255,0.85);' 'border-color: rgba(255,255,255,0.12);'
Rep 'border-color: rgba(255,255,255,0.95);' 'border-color: rgba(139,92,246,0.40);'
Rep 'border-color: rgba(255,255,255,0.98);' 'border-color: rgba(139,92,246,0.40);'
Rep 'border-color: rgba(255, 255, 255, 0.70) !important;' 'border-color: rgba(255, 255, 255, 0.12) !important;'
Rep 'border-color: rgba(255,255,255,0.7) !important;' 'border-color: rgba(255,255,255,0.12) !important;'
Rep 'background: rgba(110, 120, 155, 0.28);' 'background: rgba(139, 92, 246, 0.30);'
Rep 'background: rgba(110, 120, 155, 0.42);' 'background: rgba(139, 92, 246, 0.50);'
Rep 'scrollbar-color: rgba(124, 58, 237, 0.28) transparent;' 'scrollbar-color: rgba(139, 92, 246, 0.30) transparent;'
Rep @'
background: rgba(124, 58, 237, 0.28);
  border-radius: 999px;
'@ @'
background: rgba(139, 92, 246, 0.35);
  border-radius: 999px;
'@
Rep @'
linear-gradient(105deg, transparent 32%, rgba(255, 255, 255, 0.24) 46%, rgba(255, 255, 255, 0.05) 54%, transparent 68%),
    radial-gradient(420px 200px at 12% -10%, rgba(255, 255, 255, 0.42), transparent 70%);
'@ @'
linear-gradient(120deg, rgba(255,255,255,0.10), transparent 35%),
    radial-gradient(420px 200px at 12% -10%, rgba(255, 255, 255, 0.05), transparent 70%);
'@
Rep 'background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.95), transparent);
  opacity: 0;' 'background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.16), transparent);
  opacity: 0;'
Rep 'inset 0 1px 0 rgba(255,255,255,0.45)' 'inset 0 1px 0 rgba(255,255,255,0.12)'
Rep 'inset 0 1px 0 rgba(255,255,255,0.40)' 'inset 0 1px 0 rgba(255,255,255,0.14)'
Rep 'inset 0 1px 0 rgba(255,255,255,0.48)' 'inset 0 1px 0 rgba(255,255,255,0.14)'
Rep 'box-shadow: inset 0 0 0 1px rgba(124, 58, 237, 0.20), inset 0 0 48px rgba(124, 58, 237, 0.07);' 'box-shadow: inset 0 0 0 1px rgba(139, 92, 246, 0.28), inset 0 0 48px rgba(124, 58, 237, 0.14);'
Rep '.page-settings { --page-accent: rgba(255, 255, 255, 0.10); --page-accent-soft: rgba(49, 46, 129, 0.04); }' '.page-settings { --page-accent: rgba(255, 255, 255, 0.08); --page-accent-soft: rgba(124, 58, 237, 0.10); }'
Rep 'inset 0 1px 0 rgba(255,255,255,0.95), 0 2px 10px rgba(20,24,56,0.06);' 'inset 0 1px 0 rgba(255,255,255,0.08), 0 2px 10px rgba(0,0,0,0.25);'
Rep 'inset 0 1px 0 rgba(255,255,255,1), 0 4px 12px rgba(0,0,0,0.06);' 'inset 0 1px 0 rgba(255,255,255,0.08), 0 4px 12px rgba(0,0,0,0.25);'
Rep 'inset 0 1px 0 rgba(255,255,255,1), 0 8px 18px rgba(0,0,0,0.08);' 'inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 18px rgba(0,0,0,0.25);'

# ai-loading-core light fill
Rep @'
linear-gradient(160deg, rgba(255,255,255,0.95), rgba(255,255,255,0.55)),
    linear-gradient(135deg, rgba(139, 92, 246, 0.35), rgba(96, 165, 250, 0.22));
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,1),
    0 10px 28px -10px rgba(124, 58, 237, 0.45);
'@ @'
linear-gradient(160deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04)),
    linear-gradient(135deg, rgba(139, 92, 246, 0.45), rgba(96, 165, 250, 0.22));
  border: 1px solid rgba(196, 181, 253, 0.35);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.14),
    0 10px 28px -10px rgba(124, 58, 237, 0.55);
'@

# skeleton shimmer for dark
Rep @'
background-image: linear-gradient(
    100deg,
    rgba(255, 255, 255, 0.28) 20%,
    rgba(255, 255, 255, 0.52) 42%,
    rgba(255, 255, 255, 0.28) 64%
  ) !important;
'@ @'
background-color: rgba(255, 255, 255, 0.05) !important;
  background-image: linear-gradient(
    100deg,
    rgba(255, 255, 255, 0.04) 20%,
    rgba(139, 92, 246, 0.14) 42%,
    rgba(255, 255, 255, 0.04) 64%
  ) !important;
'@

# ---- Phase B: generic residual ----
$c = $c -replace 'background: rgba\(255, 255, 255, 0\.(4[4-9]|5[0-9]|6[0-9]|7[0-9]|8[0-9]|9[0-9])\)', 'background: rgba(255, 255, 255, 0.06)'
$c = $c -replace 'background: rgba\(255,255,255,0\.(4[4-9]|5[0-9]|6[0-9]|7[0-9]|8[0-9]|9[0-9])\)', 'background: rgba(255,255,255,0.06)'
$c = $c -replace 'background-color: rgba\(255, ?255, ?255, ?0\.(7[0-9]|8[0-9]|9[0-9])\)', 'background-color: rgba(255,255,255,0.07)'
$c = $c -replace 'rgba\(244, 240, 255, 0\.\d+\)', 'rgba(139, 92, 246, 0.08)'
$c = $c -replace 'rgba\(244,240,255,0\.\d+\)', 'rgba(139,92,246,0.08)'
$c = $c -replace 'rgba\(248, 249, 255, 0\.\d+\)', 'rgba(255, 255, 255, 0.04)'
$c = $c -replace 'rgba\(250, 250, 255, 0\.\d+\)', 'rgba(255, 255, 255, 0.03)'
$c = $c -replace 'rgba\(255, 255, 255, 0\.85\)', 'rgba(255, 255, 255, 0.10)'
$c = $c -replace 'rgba\(255,255,255,0\.85\)', 'rgba(255,255,255,0.10)'
$c = $c -replace 'border-color: rgba\(255, ?255, ?255, ?0\.(5[0-9]|6[0-9]|7[0-9]|8[0-9]|9[0-9])\)', 'border-color: rgba(255, 255, 255, 0.12)'
$c = $c -replace 'border-top: 1px solid rgba\(255, ?255, ?255, ?0\.(5[0-9]|6[0-9])\);', 'border-top: 1px solid rgba(255, 255, 255, 0.08);'
$c = $c -replace 'border-left: 1px solid rgba\(255, ?255, ?255, ?0\.(5[0-9]|6[0-9])\);', 'border-left: 1px solid rgba(255, 255, 255, 0.08);'
$c = $c -replace 'border-bottom: 1px solid rgba\(255, ?255, ?255, ?0\.(4[0-9]|5[0-9]|6[0-9])\);', 'border-bottom: 1px solid rgba(255, 255, 255, 0.08);'
$c = $c -replace 'inset 0 1px 0 rgba\(255, ?255, ?255, ?0\.(6[0-9]|7[0-9]|8[0-9]|9[0-9])\)', 'inset 0 1px 0 rgba(255, 255, 255, 0.08)'
$c = $c -replace 'inset 0 1px 0 rgba\(255, ?255, ?255, ?1\)', 'inset 0 1px 0 rgba(255, 255, 255, 0.08)'
$c = $c -replace '0 1px 0 rgba\(255, ?255, ?255, ?0\.(6[0-9]|7[0-9]|8[0-9]|9[0-9])\)', '0 1px 0 rgba(255, 255, 255, 0.06)'
$c = $c -replace '#6D5CE7', '#7C3AED'
$c = $c -replace '#806EF2', '#8B5CF6'
$c = $c -replace '#5B4BD6', '#A855F7'
$c = $c -replace '#F3F5FA', '#080412'
$c = $c -replace '#172033', '#F8FAFC'

Set-Content -LiteralPath $p -Value $c -NoNewline
Write-Output ('len=' + $c.Length)
foreach ($f in @('rgba(255, 255, 255, 0.85)', 'rgba(244, 240, 255', 'rgba(248, 249, 255', '#6D5CE7', '#F3F5FA', 'themes: light', 'var(--brand-navy)')) {
  $n = ([regex]::Matches($c, [regex]::Escape($f))).Count
  Write-Output ($f + ' => ' + $n)
}
