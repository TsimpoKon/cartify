export function ProductArt({name}:{name:string}){
 const shapes:Record<string,React.ReactNode>={
 'Studio Headphones':<g><path d="M35 85V65a45 45 0 0 1 90 0v20" fill="none" stroke="#30443e" strokeWidth="12"/><rect x="25" y="70" width="30" height="48" rx="12"/><rect x="105" y="70" width="30" height="48" rx="12"/></g>,
 'Desk Lamp':<g><path d="M80 115V45L105 25" stroke="#30443e" strokeWidth="7" fill="none"/><path d="M90 20h35l15 38H75z"/><ellipse cx="80" cy="120" rx="40" ry="7"/></g>,
 'Canvas Backpack':<g><rect x="42" y="30" width="76" height="100" rx="20"/><rect x="55" y="78" width="50" height="35" rx="8" fill="#b9c9b9"/><path d="M65 30v-8h30v8" stroke="#30443e" strokeWidth="6" fill="none"/></g>,
 'Mechanical Keyboard':<g><rect x="12" y="48" width="136" height="68" rx="8"/>{Array.from({length:36},(_,i)=><rect key={i} x={20+i%9*14} y={56+Math.floor(i/9)*14} width="10" height="10" rx="2" fill="#d9e3d8"/>)}</g>,
 'Travel Bottle':<g><rect x="62" y="18" width="36" height="20" rx="5"/><rect x="50" y="35" width="60" height="100" rx="19"/><path d="M52 72h56" stroke="#b9c9b9" strokeWidth="12"/></g>,
 'Wireless Mouse':<g><rect x="45" y="20" width="70" height="115" rx="35"/><path d="M80 22v42M46 65h68" stroke="#b9c9b9" strokeWidth="3"/><rect x="75" y="35" width="10" height="22" rx="5" fill="#b9c9b9"/></g>};
 return <svg viewBox="0 0 160 150" width="150" height="140" aria-hidden="true" fill="#456354"><ellipse cx="80" cy="138" rx="58" ry="6" fill="#30443e" opacity=".12"/>{shapes[name]||<rect x="40" y="35" width="80" height="85" rx="12"/>}</svg>;
}
