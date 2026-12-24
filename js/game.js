// Little Number Explorers — game engine (ES module).
// Monolith generators for ages 2-11; migrated ages (currently 12) use curriculum/age-N/*.js.
import {
  rng, rand, shuffle, pick, gcd, word, optionNums, nameOptions,
  difficulty, passThreshold, fmt2, numChoices, cleanName,
  shapes, colors, items, scale
} from './curriculum/shared.js';
import { preloadAge, isMigrated, getProfileFor, getGenerator } from './curriculum/index.js';const topics={drag:{name:'Drag Garden',icon:'👆',color:'#8c75db',pastel:'#eee8ff',label:'Drag and drop',title:'Drag it home!',desc:'Drag each picture into its matching box.'},
 count:{name:'Counting Garden',icon:'🌱',color:'#58bd74',pastel:'#dff7df',label:'Counting',title:"Let's count!",desc:'Count the pictures and choose the number.'},
 number:{name:'Number Meadow',icon:'🔢',color:'#f5a94c',pastel:'#fff0d5',label:'Number recognition',title:'Meet the numbers!',desc:'Recognize numerals and hear their names.'},
 numberName:{name:'Number Names',icon:'🔤',color:'#f5a94c',pastel:'#fff0d5',label:'Name numbers',title:'Name that number!',desc:'Match each numeral to its written name.'},
 shape:{name:'Shape Island',icon:'🔷',color:'#479eea',pastel:'#e3f2ff',label:'Recognize shapes',title:'Shapes are fun!',desc:'Match circles, squares, triangles and more.'},
 shapeName:{name:'Shape Detectives',icon:'🔶',color:'#479eea',pastel:'#e3f2ff',label:'Name shapes',title:'Name that shape!',desc:'Recognize and name different shapes.'},
 color:{name:'Rainbow World',icon:'🌈',color:'#ed7bb1',pastel:'#ffe5f2',label:'Colors',title:'Find the color!',desc:'Learn the names of colors.'},
 compare:{name:'More or Less',icon:'⚖️',color:'#a775e7',pastel:'#f1e6ff',label:'Compare',title:'More or less?',desc:'Compare groups and numbers.'},
 pattern:{name:'Pattern Playground',icon:'🎨',color:'#ed7bb1',pastel:'#ffe5f2',label:'Patterns',title:'Find the pattern!',desc:'Discover what comes next.'},
 order:{name:'Number Train',icon:'🚂',color:'#ed7859',pastel:'#ffece3',label:'Number sequences',title:'All aboard!',desc:'Find the missing numbers in a sequence.'},
 add:{name:'Addition Forest',icon:'🦒',color:'#42b7a7',pastel:'#dbf6ef',label:'Addition',title:"Let's add!",desc:'Put groups together and solve sums.'},
 subtract:{name:'Subtraction Lake',icon:'🐳',color:'#459cde',pastel:'#e0f0ff',label:'Subtraction',title:'Take it away!',desc:'Find the difference or how many are left.'},
 equal:{name:'Equal Groups',icon:'🍇',color:'#58bd74',pastel:'#dff7df',label:'Equal groups',title:'Groups of things!',desc:'Count equal groups to discover multiplication.'},
 sharing:{name:'Sharing Picnic',icon:'🧺',color:'#ed7859',pastel:'#ffece3',label:'Sharing',title:"Let's share!",desc:'Share things equally between groups.'},
 multiply:{name:'Times Table Tower',icon:'✖️',color:'#e5a743',pastel:'#fff0d3',label:'Multiplication',title:'Times tables!',desc:'Practice multiplication facts and build fluency.'},
 divide:{name:'Division Lagoon',icon:'➗',color:'#459cde',pastel:'#e0f0ff',label:'Division',title:'Divide equally!',desc:'Solve exact division and reverse multiplication.'},
 missing:{name:'Mystery Numbers',icon:'🧩',color:'#8c75db',pastel:'#eee8ff',label:'Missing numbers',title:'Solve the mystery!',desc:'Find the missing operand in equations.'},
 place:{name:'Place Value City',icon:'🏙️',color:'#42b7a7',pastel:'#dbf6ef',label:'Place value',title:'Every digit counts!',desc:'Find digits, tens, hundreds and thousands.'},
 word:{name:'Story Problems',icon:'📚',color:'#ed7bb1',pastel:'#ffe5f2',label:'Word problems',title:'Math in the world!',desc:'Solve little stories using math.'},
 multiStep:{name:'Math Mission',icon:'🚀',color:'#ed7859',pastel:'#ffece3',label:'Multi-step math',title:'Math mission!',desc:'Solve expressions with two operations.'},
 mixed:{name:'Number Castle',icon:'🏰',color:'#8c75db',pastel:'#eee8ff',label:'Mixed challenge',title:'Reach the castle!',desc:'Try a mix of the skills you have learned.'},
 bonds:{name:'Number Bonds Bridge',icon:'🌉',color:'#58bd74',pastel:'#dff7df',label:'Number bonds',title:'Find the partner!',desc:'Find the number that makes the target.'},
 greater:{name:'Sign Station',icon:'🚉',color:'#479eea',pastel:'#e3f2ff',label:'Greater or less',title:'Which sign?',desc:'Choose the sign that makes the statement true.'},
 skip:{name:'Skip-Counting Stream',icon:'🐸',color:'#42b7a7',pastel:'#dbf6ef',label:'Skip counting',title:'Hop along!',desc:'Count on by the same jump to find the missing number.'},
 halves:{name:'Doubles and Halves Orchard',icon:'🍎',color:'#e5a743',pastel:'#fff0d3',label:'Doubles and halves',title:'Double it or halve it!',desc:'Double numbers and split them in half.'},
 round:{name:'Rounding Rocket',icon:'🛰️',color:'#8c75db',pastel:'#eee8ff',label:'Rounding',title:'Round to the nearest!',desc:'Round numbers to the nearest ten or hundred.'},
 picadd:{name:'Picture Farm',icon:'🍎',color:'#e0603f',pastel:'#fde4dc',label:'Picture add',title:'Add the pictures!',desc:'Count the pictures in two groups and add them.'},
 colAdd:{name:'Column Hill',icon:'➕',color:'#e0a100',pastel:'#fff4cc',label:'Column add',title:'Add the columns!',desc:'Add two numbers without carrying.'},
 partwhole:{name:'Part Park',icon:'🔗',color:'#4f9a5b',pastel:'#e2f4e6',label:'Part-whole',title:'Find the missing part!',desc:'The whole is given. Find the missing part.'},
 area:{name:'Area Gardens',icon:'📐',color:'#3f8fd2',pastel:'#e1f0fc',label:'Area',title:'Find the area!',desc:'Work out the area of rectangles, squares and triangles.'},
 circumference:{name:'Circle Circuit',icon:'⭕',color:'#d9822b',pastel:'#fdeedd',label:'Circles',title:'Round and round!',desc:'Work out the circumference of a circle.'},
 convert:{name:'Unit Station',icon:'📏',color:'#2fa39a',pastel:'#dcf5f2',label:'Convert',title:'Change the units!',desc:'Change between metres and centimetres, grams and kilograms, and more.'},
 decimals:{name:'Decimal Dock',icon:'🔢',color:'#8a5cc2',pastel:'#efe6fb',label:'Decimals',title:'Work with decimal points!',desc:'Add, subtract, multiply and divide decimal numbers.'},
 puzzle:{name:'Puzzle Corner',icon:'🧩',color:'#e26d9a',pastel:'#fde6f1',label:'Puzzles',title:'Find the odd one out!',desc:'Spot the number that does not belong with the others.'}
};
// Official class outlines (Tanzania). Ages 2-4 have no official maths syllabus in the sources.
const syllabusByAge={"2": {"klass": "Nursery (early)", "note": "No official nursery maths syllabus was found in the sources, so activities here are play-based.", "topics": []}, "3": {"klass": "Nursery", "note": "No official nursery maths syllabus was found in the sources, so activities here are play-based.", "topics": []}, "4": {"klass": "Nursery (ready for pre-primary)", "note": "No official nursery maths syllabus was found in the sources, so activities here are play-based.", "topics": []}, "5": {"klass": "Pre-primary (Awali)", "note": "Source: Curriculum and Syllabus for Pre-Primary Education, 2016 edition.", "topics": ["Say and count numbers 1–10, and count objects up to 10", "Match objects with numbers", "Add and subtract objects", "Mould, trace and write number shapes 1–9", "Demonstrate the concept of zero (0)", "Sort, identify, draw and colour shapes; make patterns", "Compare many/few, long/short, big/small; times of day and days of the week; measurement"]}, "6": {"klass": "Standard I", "note": "Source: Muhtasari wa Elimu ya Msingi, Darasa la I, 2016 edition.", "topics": ["Count, read and write numbers 1–99", "Add to a sum not exceeding 99, and subtract", "Recognise half (nusu) and quarter (robo)", "Shillings: identify, read, write, add and subtract with sums up to 100", "Measurement: identify what is measured and the units used", "Identify and draw flat and solid shapes", "Collect and list objects from the environment"]}, "7": {"klass": "Standard II", "note": "Source: Basic Education Syllabus, Standard II, 2016 edition.", "topics": ["Count, read and write numbers 100–1000; ones, tens and hundreds place value", "Add to a sum not exceeding 1000, and subtract numbers less than 1000", "Recognise one third and two thirds", "Shillings and coins up to 1000: add, compare and subtract", "Measurement tools for length, weight and volume", "Identify and draw triangles, quadrilaterals and circles"]}, "8": {"klass": "Standard III", "note": "Source: Mathematics Syllabus for Primary Education Standard III–VI, 2023 edition (TIE).", "topics": ["Value of a digit in a multi-digit whole number; read and write multi-digit numbers", "Compare whole numbers using =, < and >; identify number sequences", "Add and subtract whole numbers; word problems", "Measure length, mass and volume and name their units", "Concept of shape; point, line, line segment and ray; construct plane figures", "Fractions as parts of objects; add and subtract fractions with the same denominator", "Units of time; 12-hour and 24-hour clock; days, weeks, months and years", "Tanzanian shillings and cents: recognise notes and coins; add and subtract money"]}, "9": {"klass": "Standard IV", "note": "Source: Mathematics Syllabus for Primary Education Standard III–VI, 2023 edition (TIE).", "topics": ["Roman numerals up to M", "Multiply and divide whole numbers", "Convert between mm and km, mg and tonnes, ml and litres; add and subtract measurements", "Perimeter and area of rectangles, squares and triangles", "Compare fractions with =, < and >; multiply and divide fractions", "Concept of decimals; add and subtract decimals", "Convert time (seconds to hours); add and subtract time", "Multiply and divide Tanzanian money"]}, "10": {"klass": "Standard V", "note": "Source: Mathematics Syllabus for Primary Education Standard III–VI, 2023 edition (TIE).", "topics": ["Multiply and divide measurements of length, mass and volume", "Concept of pi; circumference and area of a circle", "Even, odd and prime numbers; factors and multiples up to three digits; LCM and GCF", "Add and subtract fractions with different denominators; mixed fractions", "Multiply decimals; divide to decimal answers up to three places", "Convert percentages into fractions and decimals", "Algebra: terms, variables and coefficients; write, simplify and solve simple equations", "Problems involving buying and selling"]}, "11": {"klass": "Standard VI", "note": "Source: Mathematics Syllabus for Primary Education Standard III–VI, 2023 edition (TIE).", "topics": ["Solve problems involving distance and time", "Area and volume of rectangular parallelepipeds, square parallelepipeds and cylinders", "Degrees of angles in triangles, rectangles and circles", "Types of triangles and Pythagoras’ theorem", "Square of a number and square root of a number", "Concept of integers; operations with integers", "Statistics: mean, median and mode of ungrouped data", "Pie charts and histograms"]}, "12": {"klass": "Standard VII", "note": "Source: Mathematics Syllabus for Standard III–VII, 2019 edition.", "topics": ["Place value and operations up to 1,000,000,000", "BODMAS; ratios; exponents; square roots of six-digit numbers", "Dividing whole numbers and fractions by fractions and decimals", "Profit and loss; income and expenditure in buying and selling", "Speed, distance and time; Pythagoras’ theorem", "Simplify and solve algebraic expressions and equations", "Line graphs; statistical projects and reports"]}};
const allTables=Array.from({length:12},(_,i)=>i+1);
const profiles={
 // ===== Ages 2-4: play-based nursery (no official maths syllabus) =====
 2:{title:'Nursery (early)',summary:'Count 1–5, match numbers, shapes, colors, patterns.',count:5,number:5,math:5,questions:3,tables:[],levels:['shape','color','count','number','drag','pattern','shape','count','number','mixed']},
 3:{title:'Nursery',summary:'Count to 8, numbers to 10, shape names, patterns and sequences.',count:8,number:10,math:8,questions:4,tables:[],levels:['count','number','shape','color','drag','pattern','order','shapeName','number','mixed']},
 4:{title:'Nursery (ready for pre-primary)',summary:'Numbers to 15, shape names, patterns, adding and taking away.',count:12,number:15,math:10,questions:4,tables:[],levels:['count','number','shapeName','pattern','compare','order','add','subtract','numberName','mixed']},
 // ===== Age 5: Pre-primary (Awali) =====
 5:{title:'Pre-primary (Awali)',summary:'Numbers to 20, adding and subtracting, shapes, patterns, sharing.',count:15,number:20,math:20,questions:5,tables:[],levels:['number','shapeName','numberName','pattern','order','add','subtract','equal','sharing','mixed']},
 // ===== Age 6: Standard I =====
 6:{title:'Standard I',summary:'Numbers to 50, sums and differences to 30, starter times tables (2, 5, 10), division and word problems.',count:20,number:50,math:50,questions:5,tables:[2,5,10],levels:['number','numberName','compare','order','add','subtract','multiply','divide','word','mixed']},
 // ===== Age 7: Standard II =====
 7:{title:'Standard II',summary:'Numbers 100–1000, place value, addition, subtraction, full tables 1–12, division, missing numbers, word problems.',count:20,number:1000,math:1000,questions:5,tables:[1,2,3,4,5,6,7,8,9,10,11,12],levels:['place','order','compare','add','subtract','multiply','divide','missing','word','mixed']},
 // ===== Age 8: Standard III =====
 8:{title:'Standard III',summary:'Multi-digit place value, compare and sequence, add and subtract, multiply and divide, fractions, word problems.',count:20,number:100000,math:100000,questions:6,tables:[1,2,3,4,5,6,7,8,9,10,11,12],levels:['place','compare','order','add','subtract','multiply','divide','fractions','word','mixed']},
 // ===== Age 9: Standard IV =====
 9:{title:'Standard IV',summary:'Roman numerals, multiplication and division, decimals, fractions, missing numbers, word problems.',count:20,number:1000000,math:1000000,questions:6,tables:[1,2,3,4,5,6,7,8,9,10,11,12],levels:['place','add','subtract','multiply','divide','missing','fractions','decimals','word','mixed']},
 // ===== Age 10: Standard V =====
 10:{title:'Standard V',summary:'Measurement, decimals, fractions, percentages, LCM and GCF, ratios, word problems, puzzles.',count:20,number:1000000,math:1000000,questions:6,tables:[1,2,3,4,5,6,7,8,9,10,11,12],levels:['place','multiply','divide','multiStep','decimals','fractions','ratios','word','puzzle','mixed']},
 // ===== Age 11: Standard VI =====
 11:{title:'Standard VI',summary:'Speed, distance and time; area and volume; Pythagoras; integers; statistics; exponents and multi-step problems.',count:20,number:10000000,math:10000000,questions:7,tables:[1,2,3,4,5,6,7,8,9,10,11,12],levels:['place','multiStep','decimals','fractions','ratios','exponents','speed','pythagoras','word','mixed']},
 // ===== Age 12: Standard VII =====
 12:{title:'Standard VII',summary:'Place value to billions, BODMAS, ratios, exponents, square roots, Pythagoras, decimals, multi-step reasoning.',count:20,number:1000000000,math:1000000000,questions:7,tables:[1,2,3,4,5,6,7,8,9,10,11,12],levels:['place','order','add','subtract','multiply','divide','multiStep','ratios','exponents','pythagoras']}
};
const ages=Object.keys(profiles).map(Number);
const operations={add:{icon:'➕',label:'Addition'},subtract:{icon:'➖',label:'Subtraction'},multiply:{icon:'✖️',label:'Multiplication'},divide:{icon:'➗',label:'Division'}};
const builderOps={4:['add','subtract','multiply','divide'],5:['add','subtract']};
function qBuilder(r,age,op,visual,cc){
 let max=age<=4?10:20,it=pick(r,items),q;
 if(op==='add'){let a=rand(r,1,max-1),b=rand(r,1,max-a),ans=a+b;q={a,b,answer:ans,prompt:visual?'How many altogether?':'Add these numbers',speak:word(a)+' plus '+word(b)+' equals what?',hint:'Start with '+word(a)+' and count on '+word(b)+'.'}}
 else if(op==='subtract'){let a=rand(r,2,max),b=rand(r,1,a-1),ans=a-b;q={a,b,answer:ans,prompt:visual?'How many are left?':'Subtract these numbers',speak:word(a)+' minus '+word(b)+' equals what?',hint:'Start with '+word(a)+' and take away '+word(b)+'.'}}
 else if(op==='multiply'){let a=rand(r,1,5),b=rand(r,1,3),ans=a*b;q={a,b,answer:ans,prompt:'How many in all the groups?',speak:word(a)+' groups of '+word(b)+'. How many altogether?',hint:'Add '+word(b)+', '+word(a)+' times.'}}
 else{let b=rand(r,1,3),c=rand(r,1,5),a=b*c;q={a,b,answer:c,prompt:'How many in each group?',speak:'Share '+word(a)+' equally among '+word(b)+' groups. How many in each group?',hint:'Think: '+word(b)+' times what equals '+word(a)+'?'}}
 return {...q,kind:op,topic:op,item:it[0],visual,options:optionNums(r,q.answer,Math.max(10,q.answer),cc)}
}
function getBuilder(age,op,display='objects',attempt=1){if(!(builderOps[age]||[]).includes(op))throw new Error('Operation unavailable for age');if(display!=='objects'&&display!=='numbers')throw new Error('Display must be objects or numbers.');let r=rng(age*7717+attempt*4421+Object.keys(operations).indexOf(op)*311+(display==='objects'?1:2)),cc=3;return Array.from({length:10},()=>qBuilder(r,age,op,display==='objects',cc))}




function getProfile(age){if(!ages.includes(age))throw new Error('Choose an age from 2 to 12.');if(isMigrated(age)){const p=getProfileFor(age);if(p)return p}return profiles[age]}
function getWorlds(age){return getProfile(age).levels.map((id,i)=>({...topics[id],id,world:i+1}))}






function shapePick(r,age,l,isColor,naming,choiceCount){let arr=isColor?colors:shapes,cc2=age===2&&!isColor?3:choiceCount,limit=Math.min(arr.length,age===2?scale(3,4,l):age===3?scale(3,6,l):scale(4,arr.length,l)),available=arr.slice(0,Math.max(cc2,limit)),a=pick(r,available),set=shuffle(r,[a,...shuffle(r,available.filter(x=>x!==a)).slice(0,cc2-1)]);let word=isColor?a.key+' color':a.key,variants=[ 'Find the '+word,'Tap the '+word,'Which one is the '+word+'?' ],text=pick(r,variants);return {kind:isColor?'color':naming?'shapeName':'shape',prompt:naming?'What shape is this?':text,speak:naming?'What shape is this? Choose '+set.map(x=>x.label).join(', ')+'.':text,answer:a.key,options:set.map(x=>x.key),data:set,hint:naming?'Look closely at its edges and corners.':'Look for the matching '+(isColor?'color.':'shape.'),sample:a,visual:age<=3||naming}}
function qCount(r,age,p,l,cc,i){const d=difficulty(age,l);let max=Math.min(age<=2?3:age===3?8:age===4?12:15,Math.max(age<=2?3:5,Math.round(d.maxNum))),it=pick(r,items),a=l===1&&age===2?(i%2)+1:rand(r,age>2&&l>10?0:1,max);return {kind:'count',prompt:'How many '+it[2]+'?',speak:'How many '+it[2]+'? Count them, then choose a number.',item:it[0],n:a,answer:a,options:optionNums(r,a,Math.max(max,cc-1),cc),hint:a===0?'There are none. That means zero.':'Tap each picture to count it!'}}
function qNumber(r,age,p,l,cc,naming){const d=difficulty(age,l);let max=Math.max(age<=3?3:age===4?8:age===5?10:20,d.maxNum),lo=age>=6?Math.floor(max*0.4):(age===2&&l<9?1:0),a=rand(r,lo,max);
 if(naming){let options=nameOptions(r,a,max,Math.min(3,cc));return {kind:'numberName',prompt:'What is the name of this number?',speak:'Choose the number name. The choices are '+options.join(', ')+'.',n:a,answer:word(a),options,hint:'Look at the digits, then say their number name.'}}
 return {kind:'number',prompt:age<=3?'Find the same number':'Find the number '+word(a),speak:'Find the number '+word(a)+'.',n:a,word:word(a),visual:age<=3,answer:a,options:optionNums(r,a,max,cc),hint:'Listen again: '+word(a)+'.'}
}
function qCompare(r,age,p,l,cc){const d=difficulty(age,l);let visual=age<=5,max=visual?Math.max(2,Math.min(12,Math.round(3+2*d.t))):Math.max(10,d.maxNum),a=rand(r,1,max),b=rand(r,1,max-1);if(b>=a)b++;let more=age===2&&l<8?true:r()<.5,it=pick(r,items);return {kind:visual?'compare':'numberCompare',prompt:'Which '+(visual?'group has '+(more?'more':'fewer'):'number is '+(more?'greater':'smaller'))+'?',speak:'Which '+(visual?'group has '+(more?'more':'fewer')+' '+it[2]:'number is '+(more?'greater':'smaller'))+'?',a,b,item:it[0],answer:visual?((more?a>b:a<b)?'left':'right'):(more?Math.max(a,b):Math.min(a,b)),options:visual?['left','right']:shuffle(r,[a,b]),hint:visual?'Count each group, then compare.':'Compare the values of the digits.',more}}
function qPattern(r,age,l,cc){let icons=shuffle(r,items.map(x=>x[0])).slice(0,3),pattern=age===2||l<8?[icons[0],icons[1]]:l<15?[icons[0],icons[0],icons[1]]:[icons[0],icons[1],icons[2]],n=age===2?4:rand(r,4,6),seq=Array.from({length:n},(_,i)=>pattern[i%pattern.length]),a=pattern[n%pattern.length];return {kind:'pattern',prompt:'What comes next?',speak:'Look at the pattern. Which picture comes next?',seq,pattern,answer:a,options:shuffle(r,[a,...shuffle(r,icons.filter(x=>x!==a)).slice(0,Math.min(cc,3)-1)]),hint:'Say the pictures in order and repeat the pattern.'}}
function qOrder(r,age,p,l,cc){const d=difficulty(age,l);let step=age<6?1:age===6?rand(r,1,5):age<=8?rand(r,1,Math.min(50,10+Math.floor(l/2))):rand(r,1,Math.min(1000,Math.round(d.maxNum/10))),max=Math.max(step*3,age<=5?Math.max(5,d.maxNum):d.maxNum),start=rand(r,0,Math.max(0,max-step*3)),seq=Array.from({length:4},(_,i)=>start+i*step);if(age>=6&&l>9&&r()<.4)seq.reverse();let pos=age<=3||l<5?3:rand(r,0,3),a=seq[pos];seq[pos]=null;return {kind:'order',prompt:'Find the missing number',speak:'What is the missing number in the sequence?',seq,step,answer:a,options:optionNums(r,a,max,cc),hint:'Look at how much the numbers change each time.'}}
function arithmetic(r,age,p,l,cc,op,practiceTable=null,i=0){const d=difficulty(age,l);let max=Math.max(age<=5?3:age===6?10:20,d.addTop),a,b,ans,it=pick(r,items),vis=age<=5||(age===6&&l<5),kind=op;
 if(op==='add'){a=rand(r,1,Math.max(1,max-1));b=rand(r,1,max-a);ans=a+b}
 if(op==='subtract'){a=rand(r,2,Math.max(2,max));b=rand(r,1,a);ans=a-b}
 if(op==='multiply'||op==='divide'||op==='equal'||op==='sharing'){
   let intro=op==='equal'||op==='sharing',tables=intro?[2,3]:p.tables,table=practiceTable??(l<=tables.length?tables[l-1]:pick(r,tables));
   if(!intro&&!tables.includes(table))throw new Error('Table unavailable for age');
   let factor=intro?rand(r,1,Math.min(4,1+Math.ceil(l/6))):practiceTable!==null?i%12+1:age<=7?rand(r,1,12):rand(r,1,d.mulB);
   if(age>=8&&!intro&&practiceTable===null){table=rand(r,2,d.mulA);factor=rand(r,2,d.mulB)}
   a=table;b=factor;ans=a*b;vis=intro||(age===6&&a*b<=20&&a<=5);
   if(op==='divide'||op==='sharing'){a=table*factor;b=table;ans=factor;vis=intro||(age===6&&a<=20)}
   kind=op==='equal'?'multiply':op==='sharing'?'divide':op;
   return {kind,topic:op,prompt:op==='equal'?'How many in all the groups?':op==='sharing'?'How many in each group?':op==='multiply'?'Multiply these numbers':'Divide these numbers',speak:op==='equal'?word(table)+' groups of '+word(factor)+'. How many altogether?':op==='sharing'?'Share '+word(a)+' equally among '+word(b)+' groups. How many in each group?':kind==='multiply'?word(a)+' times '+word(b)+' equals what?':word(a)+' divided by '+word(b)+' equals what?',a,b,table,item:it[0],visual:vis,answer:ans,options:optionNums(r,ans,kind==='multiply'?Math.max(12,table*12):12,cc),hint:kind==='multiply'?'Add '+word(b)+', '+word(a)+' times.':'Think: '+word(b)+' times what equals '+word(a)+'?'}
 }
 return {kind,prompt:kind==='add'?(vis?'How many altogether?':'Add these numbers'):(vis?'How many are left?':'Subtract these numbers'),speak:word(a)+(kind==='add'?' plus ':' minus ')+word(b)+' equals what?',a,b,item:it[0],visual:vis,answer:ans,options:optionNums(r,ans,max,cc),hint:kind==='add'?'Start with '+word(a)+' and add '+word(b)+'.':'Start with '+word(a)+' and take away '+word(b)+'.'}
}
function qMissing(r,age,p,l,cc){let op=pick(r,['add','subtract','multiply','divide']),q=arithmetic(r,age,p,l,cc,op),a=q.a,b=q.b,c=q.answer,sign={add:'+',subtract:'−',multiply:'×',divide:'÷'}[op],position=rand(r,0,1),ans=position===0?a:b,expression=(position===0?'?':a)+' '+sign+' '+(position===1?'?':b)+' = '+c;return {kind:'missing',op,a,b,c,position,expression,prompt:'Find the missing number',speak:'What number is missing from this equation?',answer:ans,options:optionNums(r,ans,Math.max(ans,p.math),cc),hint:'Use the inverse operation to work backward.'}}
function qPlace(r,age,p,l,cc){const d=difficulty(age,l);let digits=Math.max(2,Math.min(10,d.placeDigits)),min=Math.pow(10,Math.max(1,digits-1)),max=Math.pow(10,digits)-1;if(max>Number.MAX_SAFE_INTEGER)max=Number.MAX_SAFE_INTEGER;let n=rand(r,min,max),realDigits=String(n).length,position=rand(r,0,realDigits-1),names=['ones','tens','hundreds','thousands','ten-thousands','hundred-thousands','millions','ten-millions','hundred-millions','billions'],a=Math.floor(n/(10**position))%10;return {kind:'place',n,position,prompt:'Which digit is in the '+names[position]+' place?',speak:'In '+word(n)+', which digit is in the '+names[position]+' place?',answer:a,options:optionNums(r,a,9,cc),hint:'Count places from the right: ones, tens, hundreds…'}}
function qWord(r,age,p,l,cc){let op=age===6?pick(r,['add','subtract']):pick(r,['add','subtract','multiply','divide']),q=arithmetic(r,age,p,l,cc,op),a=q.a,b=q.b,story=op==='add'?'Mia has '+a+' stickers and gets '+b+' more. How many stickers does she have?':op==='subtract'?'Leo has '+a+' beads and gives away '+b+'. How many beads are left?':op==='multiply'?'There are '+a+' bags with '+b+' marbles in each. How many marbles are there?':'Share '+a+' cookies equally among '+b+' friends. How many does each friend get?';return {...q,kind:'word',op,prompt:'Solve the story',story,speak:story,visual:false,hint:'Choose the operation that matches the story.'}}
function qMulti(r,age,p,l,cc){const d=difficulty(age,l),big=age>=10;let a=rand(r,2,big?Math.min(20,5+Math.floor(l/2)):Math.min(12,age+l)),b=rand(r,2,big?12:12),c=rand(r,big?10:1,big?Math.min(99,age*2+l+10):Math.min(99,age*2+l)),k=rand(r,2,age>=12?9:6);const shape=pick(r,big?['bracket','bodmasMul','bodmasDiv','bodmasSub']:['bracketAdd','bracketSub','bracketDiv']);let expr,ans;if(shape==='bracketAdd'){expr='('+a+' + '+b+') × '+k;ans=(a+b)*k}else if(shape==='bracketSub'){expr='('+a+' × '+b+') − '+c;ans=a*b-c}else if(shape==='bracketDiv'){expr='('+ (a*b)+' ÷ '+a+') + '+c;ans=b+c}else if(shape==='bracket'){expr='('+a+' + '+b+') × '+k+' − '+c;ans=(a+b)*k-c}else if(shape==='bodmasMul'){expr=a+' + '+b+' × '+k;ans=a+b*k}else if(shape==='bodmasDiv'){expr=a+' × '+b+' + '+ (a*b)+' ÷ '+a;ans=a*b+b}else{expr=a+' × '+b+' − '+c+' × '+k;ans=a*b-c*k}return {kind:'multiStep',expression:expr,prompt:'Solve using BODMAS',speak:'Solve the expression using the correct order of operations.',answer:ans,options:optionNums(r,ans,Math.max(ans+20,Math.round(ans*1.5)),cc),hint:'BODMAS: Brackets, Orders, Division/Multiplication (left to right), Addition/Subtraction (left to right).'}}
function qBonds(r,age,p,l,cc){let target=age<=4?5:age<=7?10:age<=9?20:100,a=rand(r,1,target-1),ans=target-a;return {kind:'bonds',target,a,answer:ans,prompt:'Find the partner number',speak:word(a)+' plus what makes '+word(target)+'?',show:a+' + ? = '+target,options:optionNums(r,ans,target,cc),hint:'Count up from '+word(a)+' until you reach '+word(target)+'.'}}
function qGreater(r,age,p,l,cc){let max=scale(10,Math.min(p.number,100),l),a=rand(r,0,max),b=r()<.2?a:rand(r,0,max),ans=a<b?'<':a>b?'>':'=';return {kind:'greater',a,b,answer:ans,prompt:'Which sign makes this true?',speak:word(a)+(a<b?' is less than ':a>b?' is greater than ':' is equal to ')+word(b)+'. Which sign goes in the box?',options:shuffle(r,['<','=','>']),hint:'The open end of the sign points to the bigger number.'}}
function qSkip(r,age,p,l,cc){let steps=age<=5?[2,5,10]:age<=7?[2,3,4,5,10]:[3,4,6,7,8,9,11,12],step=pick(r,steps),start=step*rand(r,1,age<=5?5:10),seq=[0,1,2,3].map(i=>start+i*step),pos=rand(r,1,3),ans=seq[pos];return {kind:'skip',step,answer:ans,seq:seq.map((x,i)=>i===pos?null:x),prompt:'Count on by '+step,speak:'Count on by '+word(step)+'. What number is missing?',options:optionNums(r,ans,ans+step*2,cc),hint:'Add '+word(step)+' each time to find the next number.'}}
function qHalves(r,age,p,l,cc){let top=age<=7?10:age<=9?50:100,dbl=r()<.5,n,ans,show,speak,hint;if(dbl){n=rand(r,1,top);ans=2*n;show='Double '+n+' = ?';speak='What is double '+word(n)+'?';hint='Double means adding the number to itself.'}else{n=2*rand(r,1,Math.floor(top/2));ans=n/2;show='Half of '+n+' = ?';speak='What is half of '+word(n)+'?';hint='Half means splitting it into two equal parts.'}return {kind:'halves',n,answer:ans,prompt:dbl?'Double the number':'Find half of the number',speak,show,options:optionNums(r,ans,Math.max(ans,top),cc),hint}}
function qRound(r,age,p,l,cc){let unit=age<=8?10:100,n=rand(r,unit+1,10*unit-1);if(n%unit===unit/2)n++;let ans=Math.round(n/unit)*unit,others=shuffle(r,[ans+unit,ans-unit,ans+2*unit,ans-2*unit].filter(x=>x>=0&&x!==ans));return {kind:'round',n,unit,answer:ans,prompt:'Round to the nearest '+unit,speak:'Round '+word(n)+' to the nearest '+word(unit)+'.',show:String(n),options:shuffle(r,[ans,...others.slice(0,cc-1)]),hint:unit===10?'Look at the ones digit. 5 or more: round up. Less than 5: round down.':'Look at the tens digit. 5 or more: round the hundreds up. Less than 5: keep the hundreds.'}}
const puzzleRules={even:x=>x%2===0,odd:x=>x%2===1,'multiple of 5':x=>x%5===0};
function qPuzzle(r,age,p,l,cc){let max=age<=5?20:age<=8?100:500,rule=pick(r,Object.keys(puzzleRules)),ok=puzzleRules[rule],group=[];while(group.length<3){let x=rand(r,1,max);if(ok(x)&&!group.includes(x))group.push(x)}let odd;do{odd=rand(r,1,max)}while(ok(odd)||group.includes(odd));let options=shuffle(r,[...group,odd]);return {kind:'puzzle',rule,answer:odd,options,prompt:'Which one is the odd one out?',speak:'Which number does not belong? '+options.map(word).join(', ')+'.',show:options.join('   '),hint:rule==='multiple of 5'?'Which number is not a multiple of five?':'Which number is not '+rule+'?'}}
function qPuzzlePattern(r,age,p,l,cc){let steps=age<=5?[1,2,5]:age<=8?[2,3,5,10]:[4,6,8,25,50],d=pick(r,steps),s=rand(r,1,age<=5?10:age<=8?50:200),seq=[0,1,2,3].map(k=>s+k*d),next=s+4*d;let cands=[...new Set([next+d,next-d,next+1,next-1,next+2,next+d+1])].filter(x=>x>0&&x!==next);let wrong=shuffle(r,cands).slice(0,3);let options=shuffle(r,[next,...wrong]);return {kind:'puzzle',rule:'pattern',answer:next,options,prompt:'What comes next?',speak:'What comes next? '+seq.map(word).join(', ')+'.',show:seq.join(', ')+', ?',hint:'Count on by '+word(d)+' each time.'}}
function qDrag(r,age,l){
 if(age===3&&r()<.35){let max=scale(3,10,l),n=rand(r,1,max),opts=optionNums(r,n,max,3,1);return {kind:'drag',prompt:'Drag the number '+n+' into the box.',speak:'Drag '+word(n)+' into the box.',answer:n,options:opts,target:{number:n},hint:'Find the card that shows '+word(n)+'.'}}
 let color=r()<.35,pool=color?colors.slice(0,scale(3,6,l)):shapes.slice(0,scale(3,4,l)),target=pick(r,pool),others=shuffle(r,pool.filter(x=>x!==target)).slice(0,2),set=shuffle(r,[target,...others]),label=color?target.key+' color':target.key;
 return {kind:'drag',prompt:'Drag the '+label+' into the box.',speak:'Drag the '+label+' into the box.',answer:target.key,options:set.map(x=>x.key),data:set,target,hint:'Look for the same '+(color?'color':'shape')+' as the box.'}
}
// ---- Advanced generators (Standard V-VII syllabus) ----

function qRatios(r,age,p,l,cc){
 const d=difficulty(age,l),mode=pick(r,['simplify','share','missing']);
 if(mode==='simplify'){let g=rand(r,2,Math.max(4,Math.min(12,4+Math.floor(l/4)))),a=rand(r,1,Math.min(9,3+Math.floor(l/2))),b=rand(r,1,Math.min(9,3+Math.floor(l/2)));while(gcd(a,b)!==1){a=rand(r,1,9);b=rand(r,1,9)}const A=a*g,B=b*g;const ans=a+':'+b;const opts=shuffle(r,[ans,(A)+':'+(B),(A+g)+':'+(B+g),(A*2)+':'+(B*2),(B)+':'+(a)]).slice(0,3);const all=shuffle(r,[ans,...opts.filter(o=>o!==ans).slice(0,cc-1)]);return {kind:'ratios',prompt:'Simplify the ratio '+A+' : '+B,show:A+' : '+B,answer:ans,options:all,hint:'Divide both parts by their highest common factor.'}}
 if(mode==='share'){let a=rand(r,1,5),b=rand(r,1,5);if(a===b)b++;const total=(a+b)*rand(r,2,Math.max(3,Math.min(20,3+Math.floor(l/2))));const part=total*a/(a+b);const answer=part;return {kind:'ratios',prompt:'Share '+total+' in the ratio '+a+' : '+b+' — what is the larger share?'.replace('larger',a>=b?'larger':'larger'),show:total+' in ratio '+a+' : '+b,answer,options:optionNums(r,answer,Math.max(total,answer),cc),hint:'Add the ratio parts, divide the total, then multiply by the part you want.'}}
 // missing term
 let a=rand(r,1,6),b=rand(r,1,6),g=rand(r,2,Math.min(8,2+Math.floor(l/3)));const A=a*g,B=b*g;const askFirst=r()<0.5;return {kind:'ratios',prompt:'Find the missing term in the ratio',show:(askFirst?'? : '+B:'A placeholder').replace('A placeholder',A+' : ?'),answer:askFirst?a:b,options:optionNums(r,askFirst?a:b,Math.max(A,B),cc),hint:'Both parts are multiplied by the same number.'}
}
function qExponents(r,age,p,l,cc){
 const mode=pick(r,['square','cube','root','power']);
 if(mode==='square'){const n=rand(r,age>=11?3:2,Math.min(30,age<=8?8:12+Math.floor(l/2)));return {kind:'exponents',prompt:'What is '+n+'²?',show:n+'² = ?',answer:n*n,options:optionNums(r,n*n,Math.max(n*n,n*n*2),cc),hint:'A square means multiply the number by itself.'}}
 if(mode==='cube'){const n=rand(r,2,Math.min(12,age<=9?5:8));return {kind:'exponents',prompt:'What is '+n+'³?',show:n+'³ = ?',answer:n*n*n,options:optionNums(r,n*n*n,Math.max(n*n*n,n*n*n+30),cc),hint:'A cube means multiply the number by itself three times.'}}
 if(mode==='root'){const n=rand(r,2,Math.min(age<=9?10:25,Math.round(8+age))),ans=n;return {kind:'exponents',prompt:'What is √'+n*n+'?',show:'√'+(n*n)+' = ?',answer:ans,options:optionNums(r,ans,Math.max(n*n,20),cc),hint:'Find the number that multiplies by itself to make '+(n*n)+'.'}}
 const base=rand(r,2,age<=9?4:6),exp=rand(r,2,age<=9?3:4);let v=Math.pow(base,exp);if(v>10000)v=Math.pow(base,2);const e=Math.round(Math.log(v)/Math.log(base));return {kind:'exponents',prompt:'What is '+base+' to the power of '+e+'?',show:base+'^'+e+' = ?',answer:v,options:optionNums(r,v,Math.max(v+10,v*2),cc),hint:'Multiply '+base+' by itself '+e+' times.'}
}
function qPythagoras(r,age,p,l,cc){
 const triples=[[3,4,5],[5,12,13],[6,8,10],[8,15,17],[7,24,25],[9,12,15],[10,24,26],[20,21,29],[12,16,20]];
 const t=pick(r,triples.filter(x=>x[2]<=Math.max(15,10+l)));const [a,b,c]=t;const scale=rand(r,1,age>=12?3:2);
 const A=a*scale,B=b*scale,C=c*scale;const findHyp=r()<0.6;
 if(findHyp)return {kind:'pythagoras',prompt:'Find the hypotenuse of a right triangle',show:'a = '+A+' cm, b = '+B+' cm, c = ?',answer:C,options:optionNums(r,C,Math.max(C*2,C+20),cc),hint:'a² + b² = c². Square both legs, add, then find the square root.'};
 return {kind:'pythagoras',prompt:'Find the missing leg of a right triangle',show:'a = ?, b = '+B+' cm, c = '+C+' cm',answer:A,options:optionNums(r,A,Math.max(C,C+20),cc),hint:'c² − b² = a². Subtract the leg squared from the hypotenuse squared, then square root.'};
}
function qFractions(r,age,p,l,cc){
 const mode=pick(r,['add','sub','mul','div']);const max=age>=11?12:age===10?10:8;
 let a=rand(r,1,max),b=rand(r,2,max),c=rand(r,1,max),e=rand(r,2,max);
 // Subtraction: ensure the left fraction is larger so the result is positive.
 if(mode==='sub' && a*e < c*b){ [a,c]=[c,a]; [b,e]=[e,b]; }
 const num = mode==='add'? a*e+c*b : mode==='sub'? a*e-c*b : mode==='mul'? a*c : a*e;
 const den = mode==='add'||mode==='sub'? b*e : mode==='mul'? b*e : b*c;
 const g=gcd(num,den);const N=num/g,D=den/g;const ans=D===1?String(N):(N+'/'+D);
 const sign={add:'+',sub:'−',mul:'×',div:'÷'}[mode];
 const show=a+'/'+b+' '+sign+' '+c+'/'+e+' = ?';
 const decoys=[''+(a+c)+'/'+(b+e),''+num+'/'+(den+1),''+(num+1)+'/'+den,'1/2','2/3','1/3',String(N)].filter(x=>x!==ans&&x!=='0');
 return {kind:'fractions',prompt:'Work out the fraction sum',show,answer:ans,options:shuffle(r,[ans,...shuffle(r,[...new Set(decoys)]).slice(0,cc-1)]),hint:mode==='add'||mode==='sub'?'Find a common denominator first.':'Multiply the numerators, multiply the denominators, then simplify.'};
}
function qProfitLoss(r,age,p,l,cc){
 const cost=rand(r,10,Math.max(50,Math.min(500,50+Math.floor(l*10))));
 const percent=pick(r,[5,10,15,20,25,50]);
 const isLoss=r()<0.4;
 const change=cost*percent/100;const selling=isLoss?cost-change:cost+change;
 const mode=pick(r,['profit','percent']);
 if(mode==='profit'){const ans=selling-cost;return {kind:'profitloss',prompt:'Find the profit or loss',show:'cost = '+cost+', selling = '+selling,answer:ans,options:shuffle(r,[ans,-ans,ans+1,ans-1,cost,selling].filter((v,i,arr)=>arr.indexOf(v)===i).slice(0,cc).map(Number)),hint:'Profit = selling − cost; loss = cost − selling.'}}
 const ans=percent;return {kind:'profitloss',prompt:'Find the percentage '+(isLoss?'loss':'profit'),show:'cost = '+cost+', selling = '+selling,answer:ans,options:optionNums(r,ans,Math.max(percent+20,50),cc),hint:'% = (change ÷ cost) × 100.'};
}
function qSpeed(r,age,p,l,cc){
 const mode=pick(r,['speed','distance','time']);
 const s=rand(r,4,Math.max(10,Math.min(90,20+Math.floor(l*3))));
 const t=rand(r,2,Math.max(6,Math.min(12,2+Math.floor(l/3))));
 const dist=s*t;
 if(mode==='speed'){return {kind:'speed',prompt:'Find the speed',show:'distance = '+dist+' km, time = '+t+' h',answer:s,options:optionNums(r,s,Math.max(s+40,s*2),cc),hint:'Speed = distance ÷ time.'}}
 if(mode==='distance'){return {kind:'speed',prompt:'Find the distance',show:'speed = '+s+' km/h, time = '+t+' h',answer:dist,options:optionNums(r,dist,Math.max(dist+100,dist*2),cc),hint:'Distance = speed × time.'}}
 return {kind:'speed',prompt:'Find the time',show:'distance = '+dist+' km, speed = '+s+' km/h',answer:t,options:optionNums(r,t,Math.max(t+10,t*2),cc),hint:'Time = distance ÷ speed.'};
}
function makeQuestion(r,age,p,l,cc,topic,i,table=null){if(topic==='mixed'){let pool=p.levels.filter(t=>t!=='mixed');if(!pool.length)pool=['number'];topic=pool[(i+l+rand(r,0,pool.length-1))%pool.length];}switch(topic){
 case 'drag':return qDrag(r,age,l);case 'count':return qCount(r,age,p,l,cc,i);
 case 'number':return qNumber(r,age,p,l,cc,false);
 case 'numberName':return qNumber(r,age,p,l,cc,true);
 case 'shape':case 'shapeName':case 'color':return shapePick(r,age,l,topic==='color',topic==='shapeName',cc);
 case 'compare':return qCompare(r,age,p,l,cc);
 case 'pattern':return qPattern(r,age,l,cc);
 case 'order':return qOrder(r,age,p,l,cc);
 case 'add':case 'subtract':case 'equal':case 'sharing':case 'multiply':case 'divide':return arithmetic(r,age,p,l,cc,topic,table,i);
 case 'missing':return qMissing(r,age,p,l,cc);
 case 'place':return qPlace(r,age,p,l,cc);
 case 'word':return qWord(r,age,p,l,cc);
 case 'multiStep':return qMulti(r,age,p,l,cc);
 case 'bonds':return qBonds(r,age,p,l,cc);
 case 'greater':return qGreater(r,age,p,l,cc);
 case 'skip':return qSkip(r,age,p,l,cc);
 case 'halves':return qHalves(r,age,p,l,cc);
 case 'round':return qRound(r,age,p,l,cc);
 case 'picadd':return qPictureAdd(r,age,p,l,cc);
 case 'colAdd':return qColumnAdd(r,age,p,l,cc);
 case 'partwhole':return qPartWhole(r,age,p,l,cc);
 case 'area':return qArea(r,age,p,l,cc);
 case 'circumference':return qCircumference(r,age,p,l,cc);
 case 'convert':return qConvert(r,age,p,l,cc);
 case 'decimals':return qDecimals(r,age,p,l,cc);
 case 'ratios':return qRatios(r,age,p,l,cc);
 case 'exponents':return qExponents(r,age,p,l,cc);
 case 'pythagoras':return qPythagoras(r,age,p,l,cc);
 case 'fractions':return qFractions(r,age,p,l,cc);
 case 'profitloss':return qProfitLoss(r,age,p,l,cc);
 case 'speed':return qSpeed(r,age,p,l,cc);
 case 'puzzle':return rand(r,0,1)===0?qPuzzle(r,age,p,l,cc):qPuzzlePattern(r,age,p,l,cc);
 default:throw new Error('Invalid skill: '+topic)
}}
// Seconds allowed per question on the countdown: 10 for easy questions, up to 45 (never more) for the hardest.
function questionSeconds(q){let s=10;const harder=['missing','multiStep','word','multiply','divide','order','skip','greater','bonds','halves','round','puzzle','area','circumference','convert','decimals','ratios','exponents','pythagoras','fractions','profitloss','speed'];if(harder.includes(q.kind))s+=10;if(q.kind==='multiStep'||q.kind==='word')s+=10;if(typeof q.answer==='number'&&q.answer>=100)s+=5;if(typeof q.answer==='number'&&q.answer>=1000)s+=10;return Math.min(45,s)}

// ---- Worksheet-style practice for ages 5–7 (picture addition, column addition, part-part-whole) ----
function qPictureAdd(r,age,p,l,cc){let max=age<=5?20:30,a=rand(r,1,max-1),b=rand(r,1,max-a),ans=a+b,obj=pick(r,['🍎','⭐','🚗','🐟','🌟']);return {kind:'picadd',prompt:'Add the pictures. Write the answer.',speak:'How many altogether? '+word(a)+' plus '+word(b)+'.',show:obj.repeat(a)+'  +  '+obj.repeat(b)+'  =  ?',answer:ans,options:optionNums(r,ans,max,3),hint:'Count the pictures in both groups, then add them together.'}}
function qColumnAdd(r,age,p,l,cc){let top=age===6?49:99,t1=rand(r,1,Math.floor(top/10)-1),t2=rand(r,1,Math.floor(top/10)-t1),u1=rand(r,0,8),u2=rand(r,0,9-u1),a=t1*10+u1,b=t2*10+u2;let ans=a+b;return {kind:'colAdd',prompt:'Add the numbers without carrying.',speak:'What is '+word(a)+' plus '+word(b)+'?',show:a+'  +  '+b+'  =  ?',answer:ans,options:optionNums(r,ans,top*2,3),hint:'Add the ones first, then add the tens.'}}
function qPartWhole(r,age,p,l,cc){let total=age===5?rand(r,3,10):age===6?rand(r,5,20):rand(r,10,50),part=rand(r,1,total-1),ans=total-part;return {kind:'partwhole',prompt:'Fill in the missing part.',speak:word(total)+' is the whole. '+word(part)+' is one part. What is the other part?',show:total+'  =  '+part+'  +  ?',answer:ans,options:optionNums(r,ans,total,3),hint:'Take the known part away from the whole.'}}
// ---- Measurement and decimal practice (ages 8–11, from the 2023 TIE syllabus) ----
// Answers are strings so they compare exactly. Decimals are stored in hundredths and printed with two places.


function qArea(r,age,p,l,cc){let big=age>=10?25:12,shape=pick(r,['rectangle','square','triangle']),a,b,area,show,name;
 if(shape==='rectangle'){a=rand(r,2,big);b=rand(r,2,big);area=a*b;name='rectangle';show='length '+a+' cm, width '+b+' cm'}
 else if(shape==='square'){a=rand(r,2,big);area=a*a;name='square';show='side '+a+' cm'}
 else{a=rand(r,2,big);b=2*rand(r,1,Math.floor(big/2));area=a*b/2;name='triangle';show='base '+a+' cm, height '+b+' cm'}
 let c=numChoices(r,area,1,n=>n+' cm²');return {kind:'area',shape:name,prompt:'Find the area of this '+name+'.',speak:'Find the area of this '+name+'. '+show+'.',show,answer:c.answer,options:c.options,hint:shape==='triangle'?'Area of a triangle = base × height ÷ 2.':'Area = length × width.'}}
function qCircumference(r,age,p,l,cc){let d=rand(r,2,age>=11?20:12),h=d*314,c=numChoices(r,h,100,x=>fmt2(x)+' cm');return {kind:'circumference',prompt:'Find the circumference of the circle (π = 3.14).',speak:'Find the circumference of the circle. The diameter is '+word(d)+' centimetres. Use pi equals three point one four.',show:'diameter '+d+' cm,  π = 3.14',answer:c.answer,options:c.options,hint:'Circumference = π × diameter.'}}
const convertPairs={8:[['m','cm',100],['kg','g',1000]],9:[['cm','mm',10],['km','m',1000],['kg','g',1000],['tonnes','kg',1000],['litres','ml',1000],['g','mg',1000]]};
convertPairs[10]=convertPairs[9];convertPairs[11]=convertPairs[9];
function qConvert(r,age,p,l,cc){let pairs=convertPairs[age]||convertPairs[9],[from,to,f]=pick(r,pairs),top=age===8?20:age===9?50:99,n=rand(r,1,top),ans=n*f,c=numChoices(r,ans,f>=10?f/10:1,x=>x+' '+to);return {kind:'convert',prompt:'Change '+n+' '+from+' into '+to+'.',speak:'Change '+word(n)+' '+from+' into '+to+'.',show:n+' '+from+' = ? '+to,answer:c.answer,options:c.options,hint:'1 '+from+' is '+f+' '+to+', so multiply by '+f+'.'}}
function qDecimals(r,age,p,l,cc){const d=difficulty(age,l),dec=age>=10?3:2,mul=Math.pow(10,dec);let kind=pick(r,age===9?['add','subtract']:['add','subtract','multiply','divide']),a,b,ans,show,speak,hint;
 const fmtA=v=>Math.floor(v/100)+'.'+String(v%100).padStart(2,'0');const fmtB=v=>Math.floor(v/mul)+'.'+String(v%mul).padStart(dec,'0');if(kind==='add'||kind==='subtract'){a=rand(r,mul,Math.min(mul*50,mul*Math.max(2,dec===3?10:5)));b=rand(r,mul,a);if(kind==='add'){ans=a+b;show=fmtB(a)+' + '+fmtB(b)+' = ?';speak='What is '+fmtB(a)+' plus '+fmtB(b)+'?';hint='Line up the decimal points, then add.'}else{ans=a-b;show=fmtB(a)+' − '+fmtB(b)+' = ?';speak='What is '+fmtB(a)+' minus '+fmtB(b)+'?';hint='Line up the decimal points, then subtract.'}}
 else if(kind==='multiply'){let t=rand(r,11,Math.min(99,Math.round(20+l*3))),m=rand(r,2,9);ans=t*m*10;show=fmtA(t*10)+' × '+m+' = ?';speak='What is '+fmtA(t*10)+' times '+m+'?';hint='Multiply as whole numbers, then place the decimal point.'}
 else{let dv=rand(r,2,9),x=rand(r,25,Math.min(2000,Math.round(50+l*80)));ans=x;show=fmtA(x*dv)+' ÷ '+dv+' = ?';speak='What is '+fmtA(x*dv)+' divided by '+dv+'?';hint='Share the money or length equally: divide each part by '+dv+'.'}
 let c=numChoices(r,ans,kind==='multiply'?10:kind==='divide'?1:10,dec===3?fmtB:fmtA);return {kind:'decimals',prompt:'Work out the answer.',speak,show,answer:c.answer,options:c.options,hint}}
function getQuestions(age,stage,attempt=1){
  let p=getProfile(age);
  if(!Number.isInteger(stage)||stage<1||stage>200)throw new Error('Stage must be 1-200');
  let w=Math.floor((stage-1)/20),l=(stage-1)%20+1,r=rng(age*81191+stage*9817+attempt*1913),topic=p.levels[w];
  if(l%2===0&&topic!=='mixed'&&topic!=='multiply'&&topic!=='divide'){
    let partner=p.levels[(w+1)%10];
    if(partner==='mixed'||partner==='multiply'||partner==='divide'||partner===topic)partner=p.levels[(w+2)%10];
    if(partner!=='mixed'&&partner!=='multiply'&&partner!=='divide'&&partner!==topic)topic=partner;
  }
  let cc=age===2&&stage<=40?2:age>=8?4:3,count=p.questions;
  // ---- Migrated ages (currently 12): use the per-topic generators from the registry ----
  if(isMigrated(age)){
    const gen=getGenerator(age,topic);
    if(!gen)throw new Error('Age '+age+' is migrated but no generator for topic "'+topic+'"');
    return Array.from({length:count},(_,i)=>{
      // Mixed: pick a random topic from profile.levels, excluding "mixed"
      if(topic==='mixed'){
        const pool=p.levels.filter(t=>t!=='mixed');
        const pickTopic=pool[(i+l+rand(r,0,pool.length-1))%pool.length];
        const gen2=getGenerator(age,pickTopic);
        if(!gen2)throw new Error('Age '+age+' is migrated but no generator for topic "'+pickTopic+'"');
        return gen2(r,age,p,l,cc);
      }
      return gen(r,age,p,l,cc);
    });
  }
  // ---- Unmigrated ages (2-11): monolith path ----
  return Array.from({length:count},(_,i)=>makeQuestion(r,age,p,l,cc,topic,i));
}
function getPractice(age,topic,table=null,attempt=1){let p=getProfile(age);if(!p.skills.includes(topic)&&!p.challenges.includes(topic)&&topic!=='mixed')throw new Error('Skill unavailable for age');if(table!==null&&(!['multiply','divide'].includes(topic)||!p.tables.includes(table)))throw new Error('Invalid table');let r=rng(age*12391+attempt*7213+Object.keys(topics).indexOf(topic)*719+Number(table||0)*111),cc=age===2?2:age>=8?4:3,l=age===2?12:age<=5?15:20;
 let questions=Array.from({length:table!==null?12:p.questions+2},(_,i)=>makeQuestion(r,age,p,l,cc,topic,i,table));return table!==null?shuffle(r,questions):questions}
// 80% pass threshold: a stage unlocks the next when at least this many of its
// questions are answered correctly. N = profile.questions for the age.

// Difficulty ladder per (age, level 1..20). Levels ramp from age-appropriate
// easy to age-appropriate hardest. All generators use this instead of scale().

function fresh(age){return {age,stars:{},stagePassed:{},exams:[],tally:{right:0,wrong:0},attempts:{},practice:{},stage:1,index:0,misses:[],wrong:[],answered:false,finished:false}}
function sanitize(d,age){let f=fresh(age);if(!d||d.age!==age)return f;f.exams=(Array.isArray(d.exams)?d.exams:[]).filter(e=>e&&Number.isFinite(e.score)&&Number.isFinite(e.total)&&e.total>0&&e.score>=0&&e.score<=e.total&&Number.isFinite(e.at)).slice(-60).map(e=>({at:e.at,score:e.score,total:e.total,secs:Number.isFinite(e.secs)?e.secs:0}));f.tally={right:Number.isInteger(d.tally?.right)&&d.tally.right>=0?d.tally.right:0,wrong:Number.isInteger(d.tally?.wrong)&&d.tally.wrong>=0?d.tally.wrong:0};for(let [k,v] of Object.entries(d.pstars||{})){if(/^[0-9]:[a-zA-Z]+$/.test(k)&&Number.isInteger(v)&&v>=1&&v<=3)f.pstars[k]=v}for(let [k,v] of Object.entries(d.stars||{})){if(Number.isInteger(+k)&&+k>=1&&+k<=200&&Number.isInteger(v)&&v>=1&&v<=3)f.stars[k]=v}for(let [k,v] of Object.entries(d.attempts||{})){if(Number.isInteger(+k)&&+k>=1&&+k<=200&&Number.isInteger(v)&&v>=1)f.attempts[k]=v}let max=unlocked(f);f.stage=Number.isInteger(d.stage)&&d.stage>=1&&d.stage<=max?d.stage:max;let qs=getQuestions(age,f.stage,f.attempts[f.stage]||1);f.index=Number.isInteger(d.index)&&d.index>=0&&d.index<qs.length?d.index:0;f.misses=Array.isArray(d.misses)?[...new Set(d.misses.filter(i=>Number.isInteger(i)&&i>=0&&i<qs.length))]:[];f.wrong=Array.isArray(d.wrong)?d.wrong.filter(x=>qs[f.index].options.includes(x)&&x!==qs[f.index].answer):[];f.practice={};for(let [k,v] of Object.entries(d.practice||{})){if(topics[k]&&Number.isInteger(v)&&v>=1&&v<=9999)f.practice[k]=v}for(let [k,v] of Object.entries(d.stagePassed||{})){if(Number.isInteger(+k)&&+k>=1&&+k<=200&&v===true)f.stagePassed[+k]=true}f.answered=d.answered===true;f.finished=d.finished===true&&!!f.stagePassed[f.stage];return f}
function unlocked(d){let s=1;while(s<200&&d.stagePassed&&d.stagePassed[s])s++;if(s<200&&(!d.stagePassed||!d.stagePassed[s]))return s;return Math.min(200,s)}
function earned(misses){return misses.length===0?3:misses.length<=2?2:1}

function freshStore(){return {version:2,age:null,name:'',gender:'',sound:true,timer:true,timerPick:false,profiles:{},activeId:null,children:[]}}
function sanitizeKid(k){if(!k||typeof k!=='object'||typeof k.id!=='string')return null;let o={id:k.id.slice(0,40),name:cleanName(k.name),gender:(k.gender==='girl'||k.gender==='boy')?k.gender:'',age:ages.includes(k.age)?k.age:null};if(k.profiles&&typeof k.profiles==='object'){o.profiles={};for(let a of ages)if(k.profiles[a])o.profiles[a]=sanitize(k.profiles[a],a)}return o}
function sanitizeStore(raw){let f=freshStore();if(!raw||raw.version!==2)return f;f.sound=raw.sound!==false;f.timerPick=raw.timerPick===true;f.timer=f.timerPick?raw.timer===true:true;f.name=cleanName(raw.name);for(let a of ages){if(raw.profiles?.[a])f.profiles[a]=sanitize(raw.profiles[a],a)}if(ages.includes(raw.age))f.age=raw.age;f.gender=(raw.gender==='girl'||raw.gender==='boy')?raw.gender:'';f.activeId=typeof raw.activeId==='string'?raw.activeId.slice(0,40):null;f.children=(Array.isArray(raw.children)?raw.children:[]).map(sanitizeKid).filter(Boolean).slice(0,50);return f}
function recordPractice(d,topic){if(!topics[topic])throw new Error('Unknown practice skill.');d.practice=d.practice||{};d.practice[topic]=Math.min(9999,(d.practice[topic]||0)+1);return d}
const BACKUP_FORMAT='little-number-explorers-backup';
function exportBackup(store){return JSON.stringify({format:BACKUP_FORMAT,exportedAt:new Date().toISOString(),store:sanitizeStore(store)},null,2)}
function importBackup(text){let d;try{d=JSON.parse(text)}catch(e){throw new Error('That file is not a valid backup.')}if(!d||d.format!==BACKUP_FORMAT||!d.store)throw new Error('This is not a Little Number Explorers backup file.');if(d.store.version!==2)throw new Error('This backup is from an older version and cannot be restored.');return sanitizeStore(d.store)}
// ---- Public API (ES module exports) ----
export {
  topics, ages, profiles,
  getProfile, getWorlds, getQuestions, getPractice,
  fresh, sanitize, unlocked, earned,
  freshStore, sanitizeStore, recordPractice,
  exportBackup, importBackup,
  operations, builderOps, getBuilder,
  syllabusByAge, questionSeconds,
  // re-exports from shared.js for app.js convenience
  shapes, colors, word, cleanName, difficulty, passThreshold,
  // registry preload (async) — app.js must await preloadAge(age) before using a migrated age
  preloadAge,
};
