function e(e,t){return Array(t+1).join(e)}function t(e){return e.replace(/^\n*/,``)}function n(e){for(var t=e.length;t>0&&e[t-1]===`
`;)t--;return e.substring(0,t)}function r(e){return n(t(e))}var i=`ADDRESS.ARTICLE.ASIDE.AUDIO.BLOCKQUOTE.BODY.CANVAS.CENTER.DD.DIR.DIV.DL.DT.FIELDSET.FIGCAPTION.FIGURE.FOOTER.FORM.FRAMESET.H1.H2.H3.H4.H5.H6.HEADER.HGROUP.HR.HTML.ISINDEX.LI.MAIN.MENU.NAV.NOFRAMES.NOSCRIPT.OL.OUTPUT.P.PRE.SECTION.TABLE.TBODY.TD.TFOOT.TH.THEAD.TR.UL`.split(`.`);function a(e){return l(e,i)}var o=[`AREA`,`BASE`,`BR`,`COL`,`COMMAND`,`EMBED`,`HR`,`IMG`,`INPUT`,`KEYGEN`,`LINK`,`META`,`PARAM`,`SOURCE`,`TRACK`,`WBR`];function s(e){return l(e,o)}var c=[`A`,`TABLE`,`THEAD`,`TBODY`,`TFOOT`,`TH`,`TD`,`IFRAME`,`SCRIPT`,`AUDIO`,`VIDEO`];function l(e,t){return t.indexOf(e.nodeName)>=0}function u(e,t){return e.getElementsByTagName&&t.some(function(t){return e.getElementsByTagName(t).length})}var d=[[/\\/g,`\\\\`],[/\*/g,`\\*`],[/^-/g,`\\-`],[/^\+ /g,`\\+ `],[/^(=+)/g,`\\$1`],[/^(#{1,6}) /g,`\\$1 `],[/`/g,"\\`"],[/^~~~/g,`\\~~~`],[/\[/g,`\\[`],[/\]/g,`\\]`],[/^>/g,`\\>`],[/_/g,`\\_`],[/^(\d+)\. /g,`$1\\. `]];function f(e){return d.reduce(function(e,t){return e.replace(t[0],t[1])},e)}var p={};function m(e){return e?e.replace(/(\n+\s*)+/g,`
`):``}function h(e){var t=e.replace(/([<>()])/g,`\\$1`);return t.indexOf(` `)>=0?`<`+t+`>`:t}function g(e){return e.replace(/"/g,`\\"`)}function _(e){for(var t in this.options=e,this._keep=[],this._remove=[],this.blankRule={replacement:e.blankReplacement},this.keepReplacement=e.keepReplacement,this.defaultRule={replacement:e.defaultReplacement},this.array=[],e.rules)this.array.push(e.rules[t])}p.paragraph={filter:`p`,replacement:function(e){return`

`+e+`

`}},p.lineBreak={filter:`br`,replacement:function(e,t,n){return n.br+`
`}},p.heading={filter:[`h1`,`h2`,`h3`,`h4`,`h5`,`h6`],replacement:function(t,n,r){var i=Number(n.nodeName.charAt(1));if(r.headingStyle===`setext`&&i<3){var a=e(i===1?`=`:`-`,t.length);return`

`+t+`
`+a+`

`}return`

`+e(`#`,i)+` `+t+`

`}},p.blockquote={filter:`blockquote`,replacement:function(e){return e=r(e).replace(/^/gm,`> `),`

`+e+`

`}},p.list={filter:[`ul`,`ol`],replacement:function(e,t){var n=t.parentNode;return n.nodeName===`LI`&&n.lastElementChild===t?`
`+e:`

`+e+`

`}},p.listItem={filter:`li`,replacement:function(e,t,n){var i=n.bulletListMarker+`   `,a=t.parentNode;if(a.nodeName===`OL`){var o=a.getAttribute(`start`),s=Array.prototype.indexOf.call(a.children,t);i=(o?Number(o)+s:s+1)+`.  `}var c=/\n$/.test(e);return e=r(e)+(c?`
`:``),e=e.replace(/\n/gm,`
`+` `.repeat(i.length)),i+e+(t.nextSibling?`
`:``)}},p.indentedCodeBlock={filter:function(e,t){return t.codeBlockStyle===`indented`&&e.nodeName===`PRE`&&e.firstChild&&e.firstChild.nodeName===`CODE`},replacement:function(e,t,n){return`

    `+t.firstChild.textContent.replace(/\n/g,`
    `)+`

`}},p.fencedCodeBlock={filter:function(e,t){return t.codeBlockStyle===`fenced`&&e.nodeName===`PRE`&&e.firstChild&&e.firstChild.nodeName===`CODE`},replacement:function(t,n,r){for(var i=((n.firstChild.getAttribute(`class`)||``).match(/language-(\S+)/)||[null,``])[1],a=n.firstChild.textContent,o=r.fence.charAt(0),s=3,c=RegExp(`^`+o+`{3,}`,`gm`),l;l=c.exec(a);)l[0].length>=s&&(s=l[0].length+1);var u=e(o,s);return`

`+u+i+`
`+a.replace(/\n$/,``)+`
`+u+`

`}},p.horizontalRule={filter:`hr`,replacement:function(e,t,n){return`

`+n.hr+`

`}},p.inlineLink={filter:function(e,t){return t.linkStyle===`inlined`&&e.nodeName===`A`&&e.getAttribute(`href`)},replacement:function(e,t){var n=h(t.getAttribute(`href`)),r=g(m(t.getAttribute(`title`))),i=r?` "`+r+`"`:``;return`[`+e+`](`+n+i+`)`}},p.referenceLink={filter:function(e,t){return t.linkStyle===`referenced`&&e.nodeName===`A`&&e.getAttribute(`href`)},replacement:function(e,t,n){var r=h(t.getAttribute(`href`)),i=m(t.getAttribute(`title`));i&&=` "`+g(i)+`"`;var a,o;switch(n.linkReferenceStyle){case`collapsed`:a=`[`+e+`][]`,o=`[`+e+`]: `+r+i;break;case`shortcut`:a=`[`+e+`]`,o=`[`+e+`]: `+r+i;break;default:var s=this.references.length+1;a=`[`+e+`][`+s+`]`,o=`[`+s+`]: `+r+i}return this.references.push(o),a},references:[],append:function(e){var t=``;return this.references.length&&(t=`

`+this.references.join(`
`)+`

`,this.references=[]),t}},p.emphasis={filter:[`em`,`i`],replacement:function(e,t,n){return e.trim()?n.emDelimiter+e+n.emDelimiter:``}},p.strong={filter:[`strong`,`b`],replacement:function(e,t,n){return e.trim()?n.strongDelimiter+e+n.strongDelimiter:``}},p.code={filter:function(e){var t=e.previousSibling||e.nextSibling,n=e.parentNode.nodeName===`PRE`&&!t;return e.nodeName===`CODE`&&!n},replacement:function(e){if(!e)return``;e=e.replace(/\r?\n|\r/g,` `);for(var t=/^`|^ .*?[^ ].* $|`$/.test(e)?` `:``,n="`",r=e.match(/`+/gm)||[];r.indexOf(n)!==-1;)n+="`";return n+t+e+t+n}},p.image={filter:`img`,replacement:function(e,t){var n=f(m(t.getAttribute(`alt`))),r=h(t.getAttribute(`src`)||``),i=m(t.getAttribute(`title`)),a=i?` "`+g(i)+`"`:``;return r?`![`+n+`](`+r+a+`)`:``}},_.prototype={add:function(e,t){this.array.unshift(t)},keep:function(e){this._keep.unshift({filter:e,replacement:this.keepReplacement})},remove:function(e){this._remove.unshift({filter:e,replacement:function(){return``}})},forNode:function(e){if(e.isBlank)return this.blankRule;var t;return(t=v(this.array,e,this.options))||(t=v(this._keep,e,this.options))||(t=v(this._remove,e,this.options))?t:this.defaultRule},forEach:function(e){for(var t=0;t<this.array.length;t++)e(this.array[t],t)}};function v(e,t,n){for(var r=0;r<e.length;r++){var i=e[r];if(y(i,t,n))return i}}function y(e,t,n){var r=e.filter;if(typeof r==`string`){if(r===t.nodeName.toLowerCase())return!0}else if(Array.isArray(r)){if(r.indexOf(t.nodeName.toLowerCase())>-1)return!0}else if(typeof r==`function`){if(r.call(e,t,n))return!0}else throw TypeError("`filter` needs to be a string, array, or function")}function b(e){var t=e.nextSibling||e.parentNode;return e.parentNode.removeChild(e),t}function x(e,t,n){return e&&e.parentNode===t||n(t)?t.nextSibling||t.parentNode:t.firstChild||t.nextSibling||t.parentNode}var S=typeof window<`u`?window:{},C=function(){var e=S.DOMParser,t=!1;try{new e().parseFromString(``,`text/html`)&&(t=!0)}catch{}return t}()?S.DOMParser:function(){var e=function(){};return function(){var e=!1;try{document.implementation.createHTMLDocument(``).open()}catch{S.ActiveXObject&&(e=!0)}return e}()?e.prototype.parseFromString=function(e){var t=new window.ActiveXObject(`htmlfile`);return t.designMode=`on`,t.open(),t.write(e),t.close(),t}:e.prototype.parseFromString=function(e){var t=document.implementation.createHTMLDocument(``);return t.open(),t.write(e),t.close(),t},e}();function w(e,t){var n=typeof e==`string`?(T||=new C).parseFromString(`<x-turndown id="turndown-root">`+e+`</x-turndown>`,`text/html`).getElementById(`turndown-root`):e.cloneNode(!0);return function(e){var t=e.element,n=e.isBlock,r=e.isVoid,i=e.isPre||function(e){return e.nodeName===`PRE`};if(t.firstChild&&!i(t)){for(var a=null,o=!1,s=null,c=x(s,t,i);c!==t;){if(c.nodeType===3||c.nodeType===4){var l=c.data.replace(/[ \r\n\t]+/g,` `);if(a&&!/ $/.test(a.data)||o||l[0]!==` `||(l=l.substr(1)),!l){c=b(c);continue}c.data=l,a=c}else if(c.nodeType===1)n(c)||c.nodeName===`BR`?(a&&(a.data=a.data.replace(/ $/,``)),a=null,o=!1):r(c)||i(c)?(a=null,o=!0):a&&(o=!1);else{c=b(c);continue}var u=x(s,c,i);s=c,c=u}a&&(a.data=a.data.replace(/ $/,``),a.data||b(a))}}({element:n,isBlock:a,isVoid:s,isPre:t.preformattedCode?E:null}),n}var T;function E(e){return e.nodeName===`PRE`||e.nodeName===`CODE`}function D(e,t){return e.isBlock=a(e),e.isCode=e.nodeName===`CODE`||e.parentNode.isCode,e.isBlank=!s(e)&&!function(e){return l(e,c)}(e)&&/^\s*$/i.test(e.textContent)&&!function(e){return u(e,o)}(e)&&!function(e){return u(e,c)}(e),e.flankingWhitespace=function(e,t){if(e.isBlock||t.preformattedCode&&e.isCode)return{leading:``,trailing:``};var n=function(e){var t=e.match(/^(([ \t\r\n]*)(\s*))(?:(?=\S)[\s\S]*\S)?((\s*?)([ \t\r\n]*))$/);return{leading:t[1],leadingAscii:t[2],leadingNonAscii:t[3],trailing:t[4],trailingNonAscii:t[5],trailingAscii:t[6]}}(e.textContent);return n.leadingAscii&&O(`left`,e,t)&&(n.leading=n.leadingNonAscii),n.trailingAscii&&O(`right`,e,t)&&(n.trailing=n.trailingNonAscii),{leading:n.leading,trailing:n.trailing}}(e,t),e}function O(e,t,n){var r,i,o;return e===`left`?(r=t.previousSibling,i=/ $/):(r=t.nextSibling,i=/^ /),r&&(r.nodeType===3?o=i.test(r.nodeValue):n.preformattedCode&&r.nodeName===`CODE`?o=!1:r.nodeType===1&&!a(r)&&(o=i.test(r.textContent))),o}var k=Array.prototype.reduce;function A(e){if(!(this instanceof A))return new A(e);var t={rules:p,headingStyle:`setext`,hr:`* * *`,bulletListMarker:`*`,codeBlockStyle:`indented`,fence:"```",emDelimiter:`_`,strongDelimiter:`**`,linkStyle:`inlined`,linkReferenceStyle:`full`,br:`  `,preformattedCode:!1,blankReplacement:function(e,t){return t.isBlock?`

`:``},keepReplacement:function(e,t){return t.isBlock?`

`+t.outerHTML+`

`:t.outerHTML},defaultReplacement:function(e,t){return t.isBlock?`

`+e+`

`:e}};this.options=function(e){for(var t=1;t<arguments.length;t++){var n=arguments[t];for(var r in n)Object.prototype.hasOwnProperty.call(n,r)&&(e[r]=n[r])}return e}({},t,e),this.rules=new _(this.options)}A.prototype={turndown:function(e){if(e==null||typeof e!=`string`&&(!e.nodeType||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11))throw TypeError(e+` is not a string, or an element/document/fragment node.`);if(e===``)return``;var t=j.call(this,new w(e,this.options));return M.call(this,t)},use:function(e){if(Array.isArray(e))for(var t=0;t<e.length;t++)this.use(e[t]);else if(typeof e==`function`)e(this);else throw TypeError(`plugin must be a Function or an Array of Functions`);return this},addRule:function(e,t){return this.rules.add(e,t),this},keep:function(e){return this.rules.keep(e),this},remove:function(e){return this.rules.remove(e),this},escape:function(e){return f(e)}};function j(e){var t=this;return k.call(e.childNodes,function(e,n){n=new D(n,t.options);var r=``;return n.nodeType===3?r=n.isCode?n.nodeValue:t.escape(n.nodeValue):n.nodeType===1&&(r=N.call(t,n)),P(e,r),e},[])}function M(e){var t=this;return this.rules.forEach(function(n){typeof n.append==`function`&&P(e,n.append(t.options))}),e.join(``).replace(/^[\t\r\n]+/,``).replace(/[\t\r\n\s]+$/,``)}function N(e){var t=this.rules.forNode(e),n=j.call(this,e).join(``),r=e.flankingWhitespace;return(r.leading||r.trailing)&&(n=n.trim()),r.leading+t.replacement(n,e,this.options)+r.trailing}function P(e,r){var i=e.pop()||``,a=n(i),o=t(r),s=Math.max(i.length-a.length,r.length-o.length),c=`

`.substring(0,s);a&&e.push(a),c&&e.push(c),o&&e.push(o)}export{A as default};