// The stylesheets are authored for RTL (Arabic). postcss-rtlcss keeps them as-is for
// html[dir=rtl] and generates the mirrored rules for html[dir=ltr] (English).
export default{plugins:{'@tailwindcss/postcss':{},'postcss-rtlcss':{source:'rtl',safeBothPrefix:true,ltrPrefix:'html[dir="ltr"]',rtlPrefix:'html[dir="rtl"]',bothPrefix:'html[dir]'}}};
