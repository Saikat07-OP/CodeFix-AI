const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LN={python:'Python',c:'C',cpp:'C++',javascript:'JavaScript'};
const EX={python:[{n:'Broken Python example',c:String.raw`def greet(name)
    print("Hello, " + name)

total = 0
count = 0
for i in range(5)
    count = count + i
if count = 10:
    print "done"
print(totl)
numbers = [1, 2, 3`},{n:'Correct Python example',c:String.raw`def greet(name):
    print("Hello, " + name)

count = 0
for i in range(5):
    count = count + i
if count == 10:
    print("done")
numbers = [1, 2, 3]
print(greet("Ada"), numbers)`}],
c:[{n:'Broken C example',c:String.raw`#include <stdio.h>

int main() {
    int a = 5
    int b = 10;
    if (a = b) {
        printf("Equal\n");
    }
    printf("Sum: %d\n", a + b);
    return 0;`},{n:'Correct C example',c:String.raw`#include <stdio.h>

int add(int x, int y) {
    return x + y;
}

int main() {
    int a = 5;
    int b = 10;
    if (a == b) {
        printf("Equal\n");
    }
    printf("Sum: %d\n", add(a, b));
    return 0;
}`}],
cpp:[{n:'Broken C++ example',c:String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {1, 2, 3};
    int total = 0
    for (int i = 0; i < nums.size(); i++ {
        total += nums[i];
    }
    cout << "Total: " << total << endl
    return 0;
}`},{n:'Correct C++ example',c:String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {1, 2, 3};
    int total = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        total += nums[i];
    }
    cout << "Total: " << total << endl;
    return 0;
}`}],
javascript:[{n:'Broken JavaScript example',c:String.raw`function average(numbers) {
  var sum = 0;
  for (let i = 0; i < numbers.length; i++) {
    sum += numbers[i];
  }
  if (sum == 0) {
    console.log("Empty list";
  }
  return sum / count;
}
console.log(average([4, 8, 15]);`},{n:'Correct JavaScript example',c:String.raw`function average(numbers) {
  let sum = 0;
  for (let i = 0; i < numbers.length; i++) {
    sum += numbers[i];
  }
  return numbers.length ? sum / numbers.length : 0;
}
console.log(average([4, 8, 15]));`}]};
const KW={python:'and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield True False None',
c:'auto break case char const continue default do double else enum extern float for goto if inline int long register return short signed sizeof static struct switch typedef union unsigned void volatile while NULL',
cpp:'auto bool break case catch char class const continue default delete do double else enum false float for if int long namespace new nullptr private protected public return short signed sizeof static struct switch template this throw true try typedef unsigned using virtual void while string vector cout cin endl std',
javascript:'async await break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new of return static super switch this throw try typeof var void while yield true false null undefined'};
for(const k in KW)KW[k]=new Set(KW[k].split(' '));
const SQ='"(?:\\\\.|[^"\\\\\\n])*"?|\'(?:\\\\.|[^\'\\\\\\n])*\'?',EOT='(?![\\s\\S])';
const RE={python:/(#.*)|("""[\s\S]*?(?:"""|(?![\s\S]))|'''[\s\S]*?(?:'''|(?![\s\S]))|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|((?!)x)|(\b\d[\w.]*)|([A-Za-z_]\w*)/g,
c:/(\/\/.*|\/\*[\s\S]*?(?:\*\/|(?![\s\S])))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(^[ \t]*#.*)|(\b\d[\w.]*)|([A-Za-z_]\w*)/gm,
javascript:/(\/\/.*|\/\*[\s\S]*?(?:\*\/|(?![\s\S])))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\[\s\S]|[^`\\])*`?)|((?!)x)|(\b\d[\w.]*)|([A-Za-z_]\w*)/g};RE.cpp=RE.c;
function hl(code,lang){const re=RE[lang];re.lastIndex=0;let o='',p=0,m;
 while((m=re.exec(code))){o+=esc(code.slice(p,m.index));p=m.index+m[0].length;const t=m[0];
  const c=m[1]?'c':m[2]?'s':m[3]?'p':m[4]?'n':KW[lang].has(t)?'k':code[p]==='('?'f':'';o+=c?`<span class="${c}">${esc(t)}</span>`:esc(t)}
 return o+esc(code.slice(p))}

/* ---------- analyzer ---------- */
const PYB='abs all any bin bool bytes callable chr dict dir divmod enumerate eval exec filter float format frozenset getattr hasattr hash hex id input int isinstance iter len list map max min next object oct open ord pow print range repr reversed round set setattr sorted str sum super tuple type zip Exception ValueError TypeError KeyError IndexError ZeroDivisionError RuntimeError StopIteration NameError AttributeError ImportError OSError property staticmethod classmethod __name__ self cls';
const JSB='console Math JSON Object Array String Number Boolean Date RegExp Error TypeError RangeError Promise Map Set WeakMap Symbol BigInt parseInt parseFloat isNaN isFinite NaN Infinity setTimeout setInterval clearTimeout clearInterval requestAnimationFrame window document navigator localStorage alert prompt confirm fetch globalThis require module exports process arguments URL Event performance encodeURIComponent decodeURIComponent';
const CC=[['br','Bracket matching'],['str','String and character quotes'],['semi','Missing semicolons'],['inc','Headers and #include lines'],['asg','Assignment inside conditions'],['zero','Division by zero']];
const CHK={python:[['br','Bracket matching'],['str','String quotes'],['colon','Colons and elif'],['ind','Indentation'],['p2','Python 3 print'],['asg','Assignment inside conditions'],['nm','Undefined names'],['zero','Division by zero']],c:CC,cpp:CC,
javascript:[['br','Bracket matching'],['str','String quotes'],['eq','Strict equality'],['var','let and const'],['asg','Assignment inside conditions'],['nm','Undefined names'],['parse','Browser parser (syntax only)'],['zero','Division by zero']]};
function prep(code,lang){const py=lang==='python',out=[],un=[];let cur='',st=null,q='',line=0,sc=0;
 for(let i=0;i<code.length;i++){const c=code[i],n=code[i+1];
  if(c==='\n'){if(st==='lc')st=null;if(st==='s'){un.push({line,col:sc});st=null}out.push(cur);cur='';line++;continue}
  if(st==='lc'){cur+=' ';continue}
  if(st==='bc'){if(c==='*'&&n==='/'){cur+='  ';i++;st=null}else cur+=' ';continue}
  if(st){if(c==='\\'){cur+=' ';if(n&&n!=='\n'){cur+=' ';i++}continue}
   if(st==='t3'){if(code.substr(i,3)===q+q+q){cur+='   ';i+=2;st=null}else cur+=' ';continue}
   if(c===q){cur+=c;st=null}else cur+=' ';continue}
  if(py?c==='#':(c==='/'&&n==='/')){st='lc';cur+=py?' ':'  ';if(!py)i++;continue}
  if(!py&&c==='/'&&n==='*'){st='bc';cur+='  ';i++;continue}
  if(c==='"'||c==="'"||(lang==='javascript'&&c==='`')){
   if(py&&code.substr(i,3)===c.repeat(3)){st='t3';q=c;cur+='   ';i+=2;continue}
   st=c==='`'?'bt':'s';q=c;sc=cur.length;cur+=c;continue}
  cur+=c}
 out.push(cur);return{lines:out,un}}
const topColon=s=>{let d=0;for(let k=0;k<s.length;k++){const c=s[k];if('([{'.includes(c))d++;else if(')]}'.includes(c))d--;else if(c===':'&&d<=0&&s[k+1]!=='=')return true}return false};
const idents=s=>[...s.matchAll(/(?<![.\w])[A-Za-z_]\w*/g)].map(x=>x[0]);
const lev=(a,b)=>{const d=Array.from({length:a.length+1},(_,i)=>[i,...Array(b.length).fill(0)]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
function analyze(code,lang){
 code=code.replace(/\r\n?/g,'\n');const raw=code.split('\n'),P=prep(code,lang),S=P.lines;
 const py=lang==='python',js=lang==='javascript',cc=!py&&!js,I=[];
 const end=i=>S[i].trimEnd().length;
 const add=(id,type,title,line,msg,tip,ops=[])=>I.push({id,type,title,line,msg,tip,ops});
 const fixInd=(i,k)=>({line:i,col:0,del:raw[i].match(/^[ \t]*/)[0].length,ins:' '.repeat(k)});
 /* unterminated strings */
 P.un.forEach(u=>{const r=raw[u.line],m=r.match(/[)\];:,\s]*$/);add('str','error','Unterminated string',u.line,'A string starts here but its closing quote is missing on the same line.','Add the matching quote where the string should end.',[{line:u.line,col:m.index,del:0,ins:r[u.col]}])});
 /* brackets */
 const pair={')':'(',']':'[','}':'{'},close={'(':')','[':']','{':'}'};
 const cp=t=>{const s=S[t.i],e=end(t.i),b=s.indexOf('{',t.j+1);if(b>-1)return s.slice(0,b).trimEnd().length;const x=s.slice(0,e);return(x.endsWith(';')||(py&&x.endsWith(':')))?e-1:e};
 const unclosed=t=>add('br','error',`Unclosed “${t.c}”`,t.i,`The “${t.c}” opened here is never closed.`,`Add the closing “${close[t.c]}”.`,[(t.c==='{'&&!py)?{kind:'eof',ins:'}'}:{line:t.i,col:cp(t),del:0,ins:close[t.c]}]);
 const stack=[];
 S.forEach((s,i)=>{for(let j=0;j<s.length;j++){const c=s[j];
  if('([{'.includes(c))stack.push({c,i,j});
  else if(')]}'.includes(c)){let k=stack.length-1;while(k>=0&&stack[k].c!==pair[c])k--;
   if(k<0)add('br','error',`Unexpected “${c}”`,i,`This closing “${c}” has no matching opening bracket.`,'Remove it, or add the missing opening bracket.',[{line:i,col:j,del:1,ins:''}]);
   else{stack.splice(k+1).forEach(unclosed);stack.pop()}}}});
 stack.forEach(unclosed);
 /* bracket depth per line (for multi-line statements) */
 let d=0;const ds=[],de=[];
 S.forEach((s,i)=>{ds[i]=d;for(const c of s){if(c==='('||c==='['||(py&&c==='{'))d++;else if(c===')'||c===']'||(py&&c==='}'))d=Math.max(0,d-1)}
  const t=s.trim();if((!py&&/[{}]$/.test(t))||(py&&/^(if|elif|else|for|while|def|class|try|except|finally|with)\b.*:$/.test(t)))d=0;de[i]=d});
 const T=S.map(s=>s.trim()),nxt=i=>{for(let k=i+1;k<T.length;k++)if(T[k])return T[k];return''};
 let pn=0,pcolon=false,pcont=false,pvT='';const stk=[0];
 S.forEach((s,i)=>{const t=s.trim();if(!t)return;
  const cont=ds[i]>0||pcont,ind=s.length-s.trimStart().length;pcont=/\\$/.test(t);let miss=false,m;
  if(py&&!cont){
   const n=raw[i].match(/^[ \t]*/)[0].replace(/\t/g,'    ').length,top=stk[stk.length-1];
   if(pcolon){if(n<=pn)add('ind','error','Expected an indented block',i,'The line above ends with a colon, so this line must be indented more.',`Indent this line to ${pn+4} spaces.`,[fixInd(i,pn+4)]);else stk.push(n)}
   else if(n>top){add('ind','warning','Unexpected indent',i,'This line is indented more than the code above, but no block was opened.','Align it with the line above.',[fixInd(i,top)]);stk.push(n)}
   else if(n<top){while(stk.length>1&&stk[stk.length-1]>n)stk.pop();if(stk[stk.length-1]!==n)add('ind','error','Unindent does not match',i,'This line is indented to a level that no earlier block uses.',`Indent it to ${stk[stk.length-1]} spaces to match an outer block.`,[fixInd(i,stk[stk.length-1])])}
   pn=n;
   if(m=t.match(/^else\s+if\b/))add('colon','error','Use “elif”, not “else if”',i,'Python has no “else if”. The keyword is “elif”.','Replace “else if” with “elif”.',[{line:i,col:ind,del:m[0].length,ins:'elif'}]);
   if(/^(if|elif|else|for|while|def|class|try|except|finally|with|async\s+(def|for|with))\b/.test(t)&&!t.endsWith(':')&&!topColon(t)){miss=true;add('colon','error','Missing colon',i,'This statement starts a block, so the line must end with a colon (:).','Add a colon at the end of the line.',[{line:i,col:end(i),del:0,ins:':'}])}
   if(m=t.match(/^print(\s+)(?![(=])\S/))add('p2','error','Python 2 style print',i,'In Python 3, print is a function and needs parentheses.','Wrap the printed value in parentheses.',[{line:i,col:ind+5,del:m[1].length,ins:'('},{line:i,col:end(i),del:0,ins:')'}]);
  }
  if(cc&&t[0]!=='#'&&!cont){
   const t2=t.replace(/^[}\s]+/,''),nx=nxt(i);
   const ctl=/^(if|else\s+if|for|switch)\b/.test(t2)||(/^while\b/.test(t2)&&t[0]!=='}');
   const cont2=/(?<![+\-])[+\-]$|[*\/%=&|^<>?.~\\,(\[]$/.test(pvT),over=/(?<![+\-])[+\-]$|[*\/%=&|^<>?!.~\\,:({\[;]$/.test(t);
   if(!cont2&&!over&&/[\w)\]"']$/.test(t)&&!/^(else|do|try|default|public|private|protected)$/.test(t2)&&!(ctl&&t.endsWith(')'))&&!/^\{/.test(nx)&&!/^(&&|\|\||\?|:|\.|\*|\/|%|=|<|>|,|\)|\+(?!\+)|-(?!-))/.test(nx)&&!/^(class|struct|enum|union|namespace|template|typedef)\b/.test(t2))
    add('semi','error','Missing semicolon',i,'Statements in C and C++ end with a semicolon (;).','Add a semicolon at the end of the line.',[{line:i,col:end(i),del:0,ins:';'}])}
  if(cc&&(m=raw[i].match(/^\s*#\s*include\s+(\S.*?)\s*$/))&&!/^[<"]/.test(m[1]))add('inc','error','Malformed #include',i,'The header name after #include must be wrapped in < > or quotes.','Wrap the header name in angle brackets.',[{line:i,col:0,del:raw[i].length,ins:`#include <${m[1]}>`}]);
  const am=py?t.match(/^(if|elif|while)\s+[^=!<>()]*?[^=!<>+\-*\/%&|^:\s]\s*=(?!=)/):s.match(/\b(if|while)\s*\(\s*[\w.\[\]*]+\s*=(?!=)/);
  if(am)add('asg','warning','Assignment (=) inside a condition',i,'A single “=” assigns a value. In a condition you almost always want “==” to compare.','Use “==” to compare two values.',[{line:i,col:(py?ind:am.index)+am[0].length-1,del:0,ins:'='}]);
  if(/[\/%]\s*0+(?![\w.])/.test(s))add('zero','warning','Possible division by zero',i,'This divides (or takes a remainder) by a literal 0.','Make sure the divisor is never 0, or check it before dividing.');
  if(js){const ops=[];for(const q of s.matchAll(/(?<![=!<>])(==|!=)(?!=)/g))if(!/^\s*null\b/.test(s.slice(q.index+2)))ops.push({line:i,col:q.index+2,del:0,ins:'='});
   if(ops.length)add('eq','warning','Loose equality (== or !=)',i,'“==” converts types before comparing, which can give surprising results (0 == “0” is true).','Use “===” or “!==” so differences in type are caught.',ops);
   if(m=s.match(/\bvar\b/))add('var','warning','Prefer let or const over var',i,'“var” is function-scoped and can leak out of blocks, which causes subtle bugs.','Use “const” for values that never change, otherwise “let”.',[{line:i,col:m.index,del:3,ins:'let'}])}
  if(py)pcolon=(de[i]===0&&t.endsWith(':'))||miss;
  pvT=t});
 /* headers (C / C++) */
 if(cc){const all=S.join('\n');
  const tab=lang==='c'?[[/\b(printf|scanf|puts|getchar)\b/,'stdio\\.h','stdio.h'],[/\b(malloc|free|exit|atoi|rand)\b/,'stdlib\\.h','stdlib.h'],[/\b(strlen|strcpy|strcmp|strcat)\b/,'string\\.h','string.h'],[/\b(sqrt|pow|fabs)\b/,'math\\.h','math.h']]:[[/\b(cout|cin|cerr|endl)\b/,'iostream','iostream'],[/\bvector\s*</,'vector','vector'],[/\b(printf|scanf)\b/,'(cstdio|stdio\\.h)','cstdio'],[/\b(sqrt|pow|fabs)\b/,'(cmath|math\\.h)','cmath']];
  if(!/#\s*include\s*<bits\/stdc\+\+\.h>/.test(code))tab.forEach(([re,h,hd])=>{const li=S.findIndex(s=>re.test(s));if(li>-1&&!new RegExp('#\\s*include\\s*[<"]'+h+'[>"]').test(code))add('inc','warning',`Missing #include <${hd}>`,li,`This code uses something from <${hd}>, but that header is not included.`,`Add #include <${hd}> at the top of the file.`,[{kind:'inc',ins:`#include <${hd}>`}])});
  if(lang==='cpp'){const li=S.findIndex(s=>/(^|[^:\w])(cout|cin|cerr|endl)\b/.test(s));if(li>-1&&!/\busing\s+namespace\s+std\b|\busing\s+std::/.test(all))add('inc','warning','Missing “using namespace std;”',li,'“cout”, “cin” and “endl” live in the std namespace, so they need “std::” or a using line.','Add “using namespace std;” after the includes, or write std::cout.',[{kind:'using',ins:'using namespace std;'}])}}
 /* undefined names (Python, JavaScript) */
 if(py||js){const D=new Set((py?PYB:JSB).split(' '));let star=false,pend=false;const ad=a=>a.forEach(x=>D.add(x));
  S.forEach(s=>{let m;if(pend){ad(idents(s));if(s.includes(')'))pend=false}
   if(py){
    if(m=s.match(/\bdef\s+(\w+)\s*\(([^)]*)(\))?/)){D.add(m[1]);ad(m[2].split(',').map(p=>p.replace(/[*\s]/g,'').split(/[:=]/)[0]).filter(Boolean));if(!m[3])pend=true}
    if(m=s.match(/\bclass\s+(\w+)/))D.add(m[1]);
    if(m=s.match(/^\s*(?:from\s+[\w.]+\s+)?import\s+(.+)/)){if(m[1].trim()==='*')star=true;else m[1].split(',').forEach(x=>{const p=x.trim().split(/\s+as\s+/),n=(p[1]||p[0]).replace(/[()]/g,'').trim().split('.')[0];if(n)D.add(n)})}
    if(m=s.match(/^\s*(?:global|nonlocal)\s+(.+)/))ad(idents(m[1]));
    for(const q of s.matchAll(/\bfor\s+([^:]+?)\s+in\b/g))ad(idents(q[1]));
    for(const q of s.matchAll(/\bas\s+(\w+)/g))D.add(q[1]);
    for(const q of s.matchAll(/\blambda\s*([^:]*):/g))ad(idents(q[1]));
    for(const q of s.matchAll(/(\w+)\s*:=/g))D.add(q[1]);
    let rest=s,a;while((a=rest.match(/^\s*([A-Za-z_][\w\s,.\[\]*]*?)(?::[^=]*)?\s*(?:[-+*\/%&|^@]|\/\/|\*\*|>>|<<)?=(?!=)/))){ad(idents(a[1]));rest=rest.slice(a[0].length)}
   }else{
    for(const q of s.matchAll(/\b(?:let|const|var)\s+([^;]*)/g))q[1].split(',').forEach(p=>ad(idents(p.split('=')[0].split(/\s+(?:of|in)\s+/)[0])));
    for(const q of s.matchAll(/\bfunction\s*\*?\s*(\w*)\s*\(([^)]*)/g)){if(q[1])D.add(q[1]);ad(idents(q[2]))}
    if(m=s.match(/\b(?:class|catch\s*\()\s*(\w+)/))D.add(m[1]);
    for(const q of s.matchAll(/\(([^()]*)\)\s*=>/g))ad(idents(q[1]));
    for(const q of s.matchAll(/(?<![.\w])(\w+)\s*=>/g))D.add(q[1]);
    for(const q of s.matchAll(/(?<![.\w])(\w+)\s*\(([^()]*)\)\s*\{/g))if(!/^(if|for|while|switch|catch|function|return)$/.test(q[1])){D.add(q[1]);ad(idents(q[2]))}
   }});
  const KS=new Set(KW[lang]),seen={};
  if(!star)S.forEach((s,i)=>{if(py&&/^\s*(from|import)\b/.test(s))return;for(const q of s.matchAll(/\b[A-Za-z_]\w*/g)){const n=q[0];if(D.has(n)||KS.has(n))continue;
   const bef=s.slice(0,q.index).trimEnd().slice(-1),aft=s.slice(q.index+n.length);
   if(bef==='.'||(py&&/^\s*=(?!=)/.test(aft)&&(bef==='('||bef===','||(bef===''&&ds[i]>0)))||(js&&/^\s*:/.test(aft)))continue;
   if((seen[n]=(seen[n]||0)+1)>3)continue;
   let best=null,bd=9;if(n.length>2)for(const c of D){if(c.length<3)continue;const dd=lev(n,c);if(dd<bd&&dd<=(n.length>4?2:1)){bd=dd;best=c}}
   add('nm','warning',`“${n}” may not be defined`,i,`“${n}” is used here but is never assigned, declared or imported in this code.`,best?`Did you mean “${best}”?`:`Define it before using it, for example “${js?'let ':''}${n} = 0”.`,best?[{line:i,col:q.index,del:n.length,ins:best}]:[])}})}
 /* JavaScript: browser parser (parses only, never runs the code) */
 let parseOn=js;
 if(js&&!/^\s*(import|export)\b/m.test(code)){if(!I.some(x=>x.type==='error')){try{new Function(code)}catch(e){if(e.name==='SyntaxError')add('parse','error','JavaScript syntax error',null,'The browser’s JavaScript parser stopped with: '+e.message+'.','Check the code around the reported problem. Your code was only parsed, never run.');else parseOn=false}}}else parseOn=false;
 const checks=CHK[lang].filter(c=>c[0]!=='parse'||parseOn).map(([id,label])=>({id,label,ok:!I.some(x=>x.id===id)}));
 I.sort((a,b)=>(a.line??1e9)-(b.line??1e9));
 return{issues:I,checks,raw}}
function applyFixes(raw,issues){let L=raw.map(t=>({t,ch:false}));const by={},seen=new Set(),eof=[],inc=[],us=[];
 issues.forEach(x=>x.ops.forEach(o=>{if(o.kind==='eof'){eof.push(o.ins);return}const k=JSON.stringify(o);if(seen.has(k))return;seen.add(k);
  if(o.kind==='inc')inc.push(o.ins);else if(o.kind==='using')us.push(o.ins);else(by[o.line]=by[o.line]||[]).push(o)}));
 for(const i in by){let s=L[i].t;by[i].sort((a,b)=>b.col-a.col).forEach(o=>{s=s.slice(0,o.col)+o.ins+s.slice(o.col+o.del)});L[i]={t:s,ch:s!==L[i].t}}
 if(eof.length){while(L.length>1&&!L[L.length-1].t.trim())L.pop();eof.forEach(e=>L.push({t:e,ch:true}))}
 if(inc.length||us.length){let li=-1;L.forEach((l,i)=>{if(/^\s*#\s*include/.test(l.t))li=i});L=[...inc.map(t=>({t,ch:true})),...L.slice(0,li+1),...us.map(t=>({t,ch:true})),...L.slice(li+1)]}
 return L}
function snip(x,raw){if(!x.ops.length)return'';const o=x.ops[0];if(o.kind)return o.ins;let s=raw[o.line];[...x.ops].sort((a,b)=>b.col-a.col).forEach(p=>{s=s.slice(0,p.col)+p.ins+s.slice(p.col+p.del)});return s}

/* ---------- interface ---------- */
const ed=$('#code'),H=$('#hl'),G=$('#gut'),out=$('#out'),LS=$('#ls'),XS=$('#xs'),AB=$('#ab'),T=$('#toast');
let lang='python',marks={},fixedText='',tt;
const toast=m=>{T.textContent=m;T.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>T.classList.remove('on'),2300)};
async function copy(t){try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(_){}a.remove()}toast('Copied to clipboard')}
function gut(){const n=ed.value.split('\n').length;let h='';for(let i=0;i<n;i++)h+=`<div class="${marks[i]||''}">${i+1}</div>`;G.innerHTML=h;G.scrollTop=ed.scrollTop}
function sync(){H.innerHTML=hl(ed.value,lang)+'\n ';gut()}
function empty(){out.innerHTML='<div class="stats"><div class="st e"><b>0</b>Errors</div><div class="st w"><b>0</b>Warnings</div><div class="st o"><b>0</b>Checks passed</div></div><div class="empty">Results appear here. Load an example or paste code, then press Analyze Code.</div>'}
function fillEx(){XS.innerHTML=EX[lang].map((e,i)=>`<option value="${i}">${e.n}</option>`).join('')}
function loadEx(){ed.value=EX[lang][+XS.value||0].c;marks={};sync();empty()}
const pane=L=>`<div class="pane">${L.map((l,i)=>`<div class="ln ${l.cls}"><i>${i+1}</i><span>${hl(l.t,lang)||' '}</span></div>`).join('')}</div>`;
function render(r){
 const E=r.issues.filter(x=>x.type==='error').length,W=r.issues.length-E,ok=r.checks.filter(c=>c.ok).length;
 marks={};r.issues.forEach(x=>{if(x.line!=null&&marks[x.line]!=='e')marks[x.line]=x.type==='error'?'e':'w'});gut();
 const fx=r.issues.some(x=>x.ops.length)?applyFixes(r.raw,r.issues):null;fixedText=fx?fx.map(l=>l.t).join('\n'):'';
 let h=`<div class="stats"><div class="st e"><b>${E}</b>Errors</div><div class="st w"><b>${W}</b>Warnings</div><div class="st o"><b>${ok}/${r.checks.length}</b>Checks passed</div></div>`;
 h+=`<div class="chips">${r.checks.map(c=>`<span class="chip ${c.ok?'ok':'bad'}">${c.ok?'✓':'✕'} ${c.label}</span>`).join('')}</div>`;
 if(!r.issues.length)h+=`<div class="good"><div class="ck">✓</div><div><h3>No detectable issues</h3><p>All ${r.checks.length} checks passed for ${LN[lang]}. This does not prove the program is correct, because CodeFix AI uses simple rules, not a full compiler.</p></div></div>`;
 else h+=`<p class="note">Errors are likely syntax mistakes. Warnings are heuristic guesses and may be false alarms.</p>`+r.issues.map(x=>{const sn=snip(x,r.raw);return`<article class="is ${x.type}"><header><span class="tg">${x.type==='error'?'Error':'Warning'}</span><h3>${esc(x.title)}</h3>${x.line!=null?`<button class="lk" data-l="${x.line}">Line ${x.line+1}</button>`:''}</header>${x.line!=null?`<pre class="code">${hl(r.raw[x.line],lang)||' '}</pre>`:''}<p>${esc(x.msg)}</p><p class="tip"><b>Suggestion:</b> ${esc(x.tip)}</p>${sn?`<pre class="code fix">${hl(sn,lang)}</pre>`:''}</article>`}).join('');
 if(fx)h+=`<div class="card cmp"><div class="ch"><h3>Review the suggested correction</h3><div class="ba"><button class="btn" id="cc">Copy Corrected Code</button><button class="btn pri" id="ap">Apply to Editor</button></div></div><div class="cols"><div><h4>Original</h4>${pane(r.raw.map((t,i)=>({t,cls:marks[i]==='e'?'er':marks[i]==='w'?'wa':''})))}</div><div><h4>Suggested (changes in green)</h4>${pane(fx.map(l=>({t:l.t,cls:l.ch?'ok':''})))}</div></div><p class="note" style="margin-top:10px">Some issues need manual changes. Review everything before applying.</p></div>`;
 out.innerHTML=h}
function run(){if(!ed.value.trim()){toast('Add some code first, or load an example.');return}
 AB.disabled=true;AB.textContent='Analyzing…';out.classList.add('busy');
 setTimeout(()=>{try{render(analyze(ed.value,lang))}catch(e){out.innerHTML='<div class="empty">The analyzer hit an unexpected problem: '+esc(e.message)+'</div>'}
  AB.disabled=false;AB.textContent='Analyze Code';out.classList.remove('busy');out.scrollIntoView({behavior:'smooth',block:'nearest'})},380)}
ed.addEventListener('input',()=>{marks={};sync()});
ed.addEventListener('scroll',()=>{H.scrollTop=ed.scrollTop;H.scrollLeft=ed.scrollLeft;G.scrollTop=ed.scrollTop});
ed.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();document.execCommand('insertText',false,'    ')}});
LS.onchange=()=>{lang=LS.value;fillEx();sync();empty()};
$('#lx').onclick=loadEx;AB.onclick=run;
$('#cl').onclick=()=>{ed.value='';marks={};sync();empty();ed.focus()};
$('#cp').onclick=()=>ed.value.trim()?copy(ed.value):toast('There is no code to copy.');
$('#demo').onclick=()=>{LS.value='python';lang='python';fillEx();XS.value=0;loadEx();$('#analyzer').scrollIntoView({behavior:'smooth'});setTimeout(run,700)};
out.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='cc')copy(fixedText);
 else if(b.id==='ap'){ed.focus();ed.select();if(!document.execCommand('insertText',false,fixedText))ed.value=fixedText;marks={};sync();toast('Applied. Press Analyze Code again to re-check.')}
 else if(b.dataset.l!=null){const n=+b.dataset.l,ls=ed.value.split('\n');let a=0;for(let i=0;i<n;i++)a+=ls[i].length+1;ed.focus();ed.setSelectionRange(a,a+ls[n].length);ed.scrollTop=Math.max(0,(n-3)*21);$('#analyzer').scrollIntoView({behavior:'smooth'})}});
$('#mb').onclick=()=>$('#nv').classList.toggle('open');
document.querySelectorAll('#nv a').forEach(a=>a.onclick=()=>$('#nv').classList.remove('open'));
fillEx();loadEx();
