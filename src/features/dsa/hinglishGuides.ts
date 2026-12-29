export interface HinglishGuide {
 hook:string;
 analogy:string;
 core:string[];
 practical:string;
 mistakes:string[];
 recap:string[];
}

export const hinglishGuides:Record<string,HinglishGuide>={
 'Pointers and References':{
  hook:'Variable apni value rakhta hai; pointer us variable ka address rakhta hai. Pointer se original object ko indirectly access kar sakte ho.',
  analogy:'Address-book card par ghar ka pata likha hai. Card pata rakhta hai, ghar ka samaan nahi.',
  core:['Har object ki value aur memory location hoti hai.','&score address nikalta hai; int* address us address ko store karta hai.','*address dereference karke us memory location ki value read ya update karta hai.'],
  practical:'Functions ko original data update karna ho, ya linked list jaise nodes ko connect karna ho, pointer kaam aata hai.',
  mistakes:['nullptr ko dereference mat karo; pehle validity check karo.','Local variable ka address function se return mat karo—function khatam hote hi uski lifetime khatam hoti hai.','Reference alias hai, pointer jaisa nullable ya reassignable handle nahi.'],
  recap:['Pointer address rakhta hai, value nahi.','Dereference ka matlab address par object access karna.','Pointer use se pehle lifetime aur validity samjho.'],
 },
 'Dynamic Memory':{
  hook:'Jab program chalne ke baad size decide hota hai, runtime par memory allocate kar sakte hain. Us memory ko release karna bhi apni zimmedari hai.',
  analogy:'Storage locker rent karte ho: key milti hai, kaam ke baad locker return karna zaroori hai.',
  core:['new T ek object banata hai; new T[n] n objects ka array banata hai.','Returned pointer se allocated objects access hote hain.','Single object ke liye delete, array ke liye delete[] use karo.'],
  practical:'Runtime input ke size ka array banana ya linked-list node create karna iska basic use hai.',
  mistakes:['new[] ke saath delete[] match hona chahiye.','Memory release ke baad pointer dereference karna use-after-free hai.','Production C++ mein ownership ke liye vector/unique_ptr behtar hain; manual allocation yahan concept samajhne ke liye hai.'],
  recap:['Allocation ke saath owner clear rakho.','Har allocation ka matching cleanup hona chahiye.','Lifetime khatam hone ke baad pointer valid data nahi dikhata.'],
 },
 'Arrays':{
  hook:'Array same type ke elements ko fixed-size, contiguous memory mein rakhta hai. Index se element tak seedha pahunch sakte ho.',
  analogy:'Numbered mailboxes ki line: har box same type ka, number zero se shuru.',
  core:['Array ke elements memory mein ek ke baad ek hote hain.','Index 0 first element hai; valid range 0 se size-1 tak hoti hai.','Index se access constant time hota hai, par size aur bounds tumhe manage karne hain.'],
  practical:'Input values store karna, sorting, searching aur bahut si data structures arrays par based hain.',
  mistakes:['a[size] invalid hai—last valid index size-1 hai.','Function ko raw array dete waqt uski length alag pass karo.','Fixed array capacity se bahar write karna undefined behavior hai.'],
  recap:['Array contiguous same-type elements ka block hai.','Indices zero-based hote hain.','Har access se pehle bounds aur size confirm karo.'],
 },
 'Array Traversal and Operations':{
  hook:'Traversal ka matlab collection ke har required element ko ek planned order mein visit karna. Har loop ka start, stop aur invariant clear rakho.',
  analogy:'Attendance lete waqt seat by seat jaana; kisi ko skip ya repeat nahi karna.',
  core:['Forward scan mein i=0 se i<n tak chalte hain.','Reverse karte waqt left/right pair swap karke center ki taraf aate hain.','Insert shift right, delete shift left; direction overwrite se bachati hai.'],
  practical:'Sum, min/max, reverse, insertion aur deletion sab carefully bounded traversals se bante hain.',
  mistakes:['i<=n se array ke bahar ek extra access ho sakta hai.','Insert mein left se shift karoge to unread value overwrite ho sakti hai.','Logical size aur allocated capacity alag concepts hain.'],
  recap:['Loop invariant aur bounds pehle likho.','Shift direction data bachane ke liye hoti hai.','Empty aur one-element input bhi test karo.'],
 },
 'Linear Search':{
  hook:'Unsorted data mein target dhoondhne ka seedha tareeka: ek-ek element compare karo aur match milte hi ruk jao.',
  analogy:'Bag mein keys dhoondhte waqt ek-ek pocket check karna.',
  core:['Index 0 se scan shuru karo.','Har value ko target se compare karo.','Match na mile to next index; end tak na mile to -1.'],
  practical:'Chhoti lists ya unsorted data ke liye simple aur reliable choice hai.',
  mistakes:['Empty array mein koi element access mat karo.','First occurrence chahiye to pehle match par return karo.','Not-found case ko explicit -1 se represent karo.'],
  recap:['Sorted input ki zaroorat nahi.','Worst case mein har element check hota hai.','Match aur not-found dono test karo.'],
 },
 'Binary Search':{
  hook:'Sorted array mein har comparison ke baad search space aadha karte hain. Isliye bahut bade input mein bhi comparisons kam rehte hain.',
  analogy:'Dictionary mein beech ka page kholkar decide karna ki shabd left side hoga ya right side.',
  core:['Precondition: data sorted hona chahiye.','low, high aur mid current possible range batate hain.','Target chhota ho to high ghatao; bada ho to low badhao.'],
  practical:'Sorted arrays, first/last occurrence aur monotonic answer spaces mein use hota hai.',
  mistakes:['Unsorted array par binary search valid nahi.','Closed interval mein low<=high; half-open interval mein low<high—rules mix mat karo.','Mid ko low+(high-low)/2 likho, low+high se overflow bachane ke liye.'],
  recap:['Sortedness algorithm ki condition hai.','Har step mein range chhoti hoti hai.','Boundary, duplicate aur missing target test karo.'],
 },
 'Prefix Sum':{
  hook:'Prefix sum pehle se cumulative totals store karta hai, jisse baad mein range sum jaldi milta hai.',
  analogy:'Har mile-marker par ab tak chali total doori likhna; do markers ka difference beech ki doori deta hai.',
  core:['prefix[0]=0 se n+1 length ka array banao.','prefix[i+1]=prefix[i]+values[i].','Half-open [l,r) range ka sum prefix[r]-prefix[l] hota hai.'],
  practical:'Static array par repeated range-sum queries ko O(1) mein answer karne ke liye.',
  mistakes:['Inclusive [l,r] aur half-open [l,r) formula ko mix mat karo.','Large totals ke liye long long use karo.','Array badalne par old prefix values stale ho jaate hain.'],
  recap:['Prefix cumulative sum store karta hai.','Range sum do prefixes ka difference hai.','Index convention har query mein clear rakho.'],
 },
 'Two Pointers':{
  hook:'Do indices ko coordinated tareeke se move karke pairs ya ranges process karte hain. Sorted data mein pointer movement impossible options hata sakta hai.',
  analogy:'Line ke dono ends se chal kar beech mein milna.',
  core:['Sorted pair-sum mein left aur right se shuru karo.','Sum chhota ho to left badhao; sum bada ho to right ghatao.','Har move ka reason sorted order se justify hona chahiye.'],
  practical:'Sorted pair sum, in-place deduplication aur partitioning mein common pattern hai.',
  mistakes:['Unsorted input par pair-sum movement ka logic valid nahi.','left<right condition se same element ko do baar use karne se bacho.','Duplicates ke expected output rules pehle clear karo.'],
  recap:['Do indices ek invariant ke saath move karte hain.','Sortedness se elimination justify hota hai.','Pointer movement ko proof ke saath choose karo.'],
 },
 'Sliding Window':{
  hook:'Contiguous range ko maintain karke adjacent windows ke beech ka kaam reuse karte hain. Fixed window mein ek value add aur ek remove hoti hai.',
  analogy:'Khidki ko ek ghar aage slide karna: pichla ghar chhodo, naya ghar include karo.',
  core:['Pehle initial window ka answer calculate karo.','Next step mein leaving element subtract karo aur entering element add.','Current window state aur best-so-far ko alag rakho.'],
  practical:'Fixed-length maximum sum, substring checks aur monotonic constraints mein useful.',
  mistakes:['Window ke bahar ke elements include mat karo.','Negative values ho sakte hain to best ko zero se initialize karna galat hai.','Har window dobara sum karne se O(nk) ho sakta hai.'],
  recap:['Window contiguous honi chahiye.','State update karke repeated work hatao.','Negative aur boundary inputs test karo.'],
 },
 'Recursion Basics':{
  hook:'Recursion mein function ek smaller problem par khud ko call karta hai. Base case call chain ko rokta hai.',
  analogy:'Nesting dolls: chhoti doll tak kholo, phir return par dolls ko ulte order mein band karo.',
  core:['Base case exact smallest valid input ka answer deta hai.','Recursive case input ko base case ki taraf chhota karta hai.','Calls stack par wait karte hain; returns reverse order mein aate hain.'],
  practical:'Tree traversal, divide-and-conquer aur backtracking mein naturally fit hota hai.',
  mistakes:['Base case na ho to recursion rukegi nahi.','Input smaller na ho to infinite recursion ho sakti hai.','Deep recursion stack overflow kar sakti hai; iterative option bhi socho.'],
  recap:['Base case termination deta hai.','Har call progress kare.','Call stack memory bhi complexity ka hissa hai.'],
 },
 'Singly Linked Lists':{
  hook:'Linked list nodes ko links se jodti hai. Nodes contiguous nahi hone ke bawajood next pointer se sequence banta hai.',
  analogy:'Treasure hunt clues: har clue agle clue ka address batata hai.',
  core:['Node mein data aur next pointer hota hai.','Head first node ko point karta hai; last node ka next null hota hai.','Delete karne se pehle links rewire karo, phir node free karo.'],
  practical:'Jahan insertion/deletion positions ke aaspaas frequent ho aur node handle available ho, linked list kaam aa sakti hai.',
  mistakes:['Head ko update karna bhoolne se first-node deletion fail hota hai.','Node free karne ke baad uska next read mat karo.','Linked list mein index-based random access O(1) nahi hota.'],
  recap:['Nodes data aur links rakhte hain.','Head/list ownership clear rakho.','Rewire, then release; bounds/lifetime check karo.'],
 },
 'Bubble Sort':{
  hook:'Adjacent elements ko compare karke galat order mein hon to swap karte hain. Har full pass mein largest remaining item end tak pahunchta hai.',
  analogy:'Heavy bubbles ko row ke end ki taraf dhakelna—comparison aur swap repeat hota hai.',
  core:['Left se adjacent pairs compare karo.','Out-of-order pair swap karo.','Har pass ke baad sorted suffix ko dobara scan karne ki zaroorat nahi.'],
  practical:'Production sorting ke liye nahi; comparison, swapping aur loop invariants samajhne ke liye.',
  mistakes:['Ascending order mein condition a[i]>a[i+1] honi chahiye.','Inner loop sorted suffix ke andar mat jao.','Bubble sort worst case O(n²); large data ke liye use mat karo.'],
  recap:['Adjacent comparisons local decisions hain.','Pass ke baad ek maximum end par settle hota hai.','Educational algorithm hai, large inputs ke liye inefficient.'],
 },
};
