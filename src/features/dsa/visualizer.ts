export type VisualizerKind =
  | 'pointers'
  | 'dynamic-memory'
  | 'traversal'
  | 'linear-search'
  | 'binary-search'
  | 'prefix-sum'
  | 'two-pointers'
  | 'sliding-window'
  | 'recursion'
  | 'bubble-sort'
  | 'linked-list';

export interface VisualizerStep {
  operation: string;
  explanation: string;
  values: number[];
  active: number[];
  labels: string[];
  result?: string;
}

export interface VisualizerDefinition {
  kind: VisualizerKind;
  title: string;
  input: string;
  steps: VisualizerStep[];
}

const step = (
  operation: string,
  explanation: string,
  values: number[],
  active: number[] = [],
  labels: string[] = [],
  result?: string,
): VisualizerStep => ({ operation, explanation, values, active, labels, result });

const definitions: Record<VisualizerKind, () => VisualizerDefinition> = {
  pointers: () => ({
    kind: 'pointers',
    title: 'Pointer and memory model',
    input: 'int score = 7; int* address = &score;',
    steps: [
      step('1 · Create the variable', 'score ek int object hai. Example address 0x100 hai; real addresses run ke hisaab se badalte hain.', [7], [], ['score · 0x100']),
      step('2 · Store its address', 'address pointer mein score ka address 0x100 store hota hai; value 7 copy nahi hoti.', [7], [0], ['score · 0x100', 'address = 0x100']),
      step('3 · Dereference', '*address ka matlab: address par jo object hai uski value access karo. Yahan value 7 milegi.', [7], [0], ['*address → score']),
      step('4 · Update through pointer', '*address = 9 likhne par original score object update hota hai.', [9], [0], ['score · 0x100', 'address → 0x100']),
    ],
  }),
  'dynamic-memory': () => ({
    kind: 'dynamic-memory',
    title: 'Dynamic allocation and ownership',
    input: 'int* values = new int[3]; · then delete[] values;',
    steps: [
      step('1 · Decide runtime size', 'Program ko 3 integers chahiye. Pointer variable values apne scope mein rehta hai; allocated array alag lifetime rakhta hai.', [3], [], ['count = 3']),
      step('2 · Allocate the block', 'new int[3] free store par contiguous space banata hai aur uska pehla address pointer mein deta hai.', [3], [0], ['values owns block']),
      step('3 · Use owned elements', 'values[0..2] isi allocated array ke elements hain. Access sirf allocation ke valid lifetime mein karo.', [4, 7, 9], [0, 1, 2], ['0', '1', '2']),
      step('4 · Match the cleanup', 'new[] ke saath delete[] exactly ek baar. Release ke baad values ko dereference nahi karna.', [], [], ['block released'], 'Allocation released · do not use old pointer'),
    ],
  }),
  traversal: () => ({
    kind: 'traversal',
    title: 'Array traversal',
    input: 'values = [12, -4, 25, 8]',
    steps: [...[12, -4, 25, 8].map((value, index, values) =>
      step(`Visit index ${index}`, `values[${index}] ko ek baar process kiya. Loop index ${values.length} par stop karega, kyunki valid indices 0 se ${values.length - 1} tak hain.`, values, [index], [`i = ${index}`], `Current value: ${value}`),
    ),step('Make room at index 1', 'Insert se pehle tail se shift right karo: a[4]=a[3]. Logical size abhi 4 hi hai.', [12, -4, 25, 8, 8], [3, 4], ['read', 'insert position', '', 'source', 'destination']),step('Shift the middle values', 'a[3]=a[2], phir a[2]=a[1]. Right-to-left direction unread values ko overwrite hone se bachati hai.', [12, -4, -4, 25, 8], [1, 2, 3], ['', 'source', 'destination', 'shifted', '']),step('Write the inserted value', 'Ab a[1]=99 likho aur logical size 5 karo.', [12, 99, -4, 25, 8], [1], ['', 'inserted', '', '', ''], 'After insertion: [12, 99, -4, 25, 8]'),step('Delete index 2', 'Delete mein left-to-right shift karo: a[2]=a[3], a[3]=a[4], phir logical size 4 karo.', [12, 99, 25, 8, 8], [2, 3, 4], ['', '', 'write here', 'source', 'source'], 'After deletion: [12, 99, 25, 8]')],
  }),
  'linear-search': () => {
    const values = [12, -4, 25, 8];
    const target = 25;
    const steps = values.map((value, index) => step(
      `Compare index ${index}`,
      value === target ? `${value} target ke barabar hai, isliye search yahin rukti hai.` : `${value} target nahi hai, agle index par jao.`,
      values,
      [index],
      [`i = ${index}`],
      value === target ? `Found ${target} at index ${index}` : undefined,
    ));
    return { kind: 'linear-search', title: 'Linear search', input: `values = [${values.join(', ')}], target = ${target}`, steps };
  },
  'binary-search': () => ({
    kind: 'binary-search',
    title: 'Binary search',
    input: 'Sorted values = [3, 7, 11, 15, 19, 23, 27], target = 19',
    steps: [
      step('Check the middle', 'low=0, high=6, mid=3. values[3]=15 target se chhota hai, to left half discard karo.', [3, 7, 11, 15, 19, 23, 27], [0, 3, 6], ['low', '', '', 'mid', '', '', 'high']),
      step('Shrink to the right half', 'low=mid+1=4. Ab possible range indices 4 se 6 hai.', [3, 7, 11, 15, 19, 23, 27], [3, 4, 6], ['', '', '', 'discard', 'low', '', 'high']),
      step('Check the new middle', 'mid=floor((4+6)/2)=5. values[5]=23 target se bada hai, to right half discard karo.', [3, 7, 11, 15, 19, 23, 27], [4, 5, 6], ['', '', '', '', 'low', 'mid', 'high']),
      step('Find the target', 'high=mid-1=4. Ab mid=4 aur values[4]=19; target mil gaya.', [3, 7, 11, 15, 19, 23, 27], [4], ['', '', '', '', 'low · mid · high', '', ''], 'Found 19 at index 4'),
    ],
  }),
  'prefix-sum': () => {
    const values = [2, 1, 3, 4];
    let total = 0;
    return {
      kind: 'prefix-sum',
      title: 'Prefix sum construction',
      input: 'values = [2, 1, 3, 4]',
      steps: values.map((value, index) => {
        total += value;
        return step(`Build prefix[${index}]`, `prefix[${index}] = values[0..${index}] ka sum = ${total}.`, values, [index], [`prefix = ${total}`], `prefix[${index}] = ${total}`);
      }),
    };
  },
  'two-pointers': () => ({
    kind: 'two-pointers',
    title: 'Two pointers · pair sum',
    input: 'Sorted values = [1, 2, 4, 6, 8], target = 10',
    steps: [
      step('Start at both ends', '1 + 8 = 9, target se chhota hai. Sorted array mein left pointer aage badhao.', [1, 2, 4, 6, 8], [0, 4], ['left', '', '', '', 'right'], 'Sum = 9'),
      step('Move left inward', '2 + 8 = 10. Required pair mil gaya.', [1, 2, 4, 6, 8], [1, 4], ['', 'left', '', '', 'right'], 'Pair found: 2 + 8'),
    ],
  }),
  'sliding-window': () => ({
    kind: 'sliding-window',
    title: 'Fixed-size sliding window',
    input: 'values = [2, 1, 5, 1, 3, 2], window size = 3',
    steps: [
      step('Build first window', 'Pehle 3 elements ka sum 2+1+5=8 hai. Isko best sum maano.', [2, 1, 5, 1, 3, 2], [0, 1, 2], ['window start', '', 'window end', '', '', ''], 'Current sum = 8 · Best = 8'),
      step('Slide one position', 'Purana 2 subtract, naya 1 add: sum = 8-2+1=7. Har step mein poori window dobara sum nahi karni.', [2, 1, 5, 1, 3, 2], [1, 2, 3], ['', 'window start', '', 'window end', '', ''], 'Current sum = 7 · Best = 8'),
      step('Slide again', 'Ab 1 remove aur 3 add: sum = 7-1+3=9. Best sum 9 ho gaya.', [2, 1, 5, 1, 3, 2], [2, 3, 4], ['', '', 'window start', '', 'window end', ''], 'Current sum = 9 · Best = 9'),
      step('Final window', '1 remove aur 2 add: sum = 9-5+2=6. Best pehle window par hi 9 rehta hai.', [2, 1, 5, 1, 3, 2], [3, 4, 5], ['', '', '', 'window start', '', 'window end'], 'Current sum = 6 · Best = 9'),
    ],
  }),
  recursion: () => ({
    kind: 'recursion',
    title: 'Recursion call stack',
    input: 'sumTo(3) = 3 + sumTo(2)',
    steps: [
      step('Call sumTo(3)', 'Function apne aap ko smaller input 2 ke saath call karta hai. Current call stack mein wait karega.', [3], [0], ['sumTo(3) · waiting']),
      step('Call sumTo(2)', 'sumTo(2), sumTo(1) ka result wait kar raha hai.', [3, 2], [1], ['sumTo(3) · waiting', 'sumTo(2) · waiting']),
      step('Reach base case', 'sumTo(1) base case hai: yahan 1 return hota hai; aur recursive call nahi hoti.', [3, 2, 1], [2], ['sumTo(3) · waiting', 'sumTo(2) · waiting', 'sumTo(1) → 1']),
      step('Unwind the calls', 'Pehle sumTo(2)=2+1=3, phir sumTo(3)=3+3=6 return hota hai.', [3, 2, 1], [0, 1], ['sumTo(3) → 6', 'sumTo(2) → 3', 'sumTo(1) → 1'], 'Result = 6'),
    ],
  }),
  'bubble-sort': () => ({
    kind: 'bubble-sort',
    title: 'Bubble sort · adjacent swaps',
    input: 'values = [5, 1, 4, 2]',
    steps: [
      step('Compare 5 and 1', 'Left value bada hai, adjacent values swap karo.', [1, 5, 4, 2], [0, 1], ['swap', 'swap'], 'After swap: [1, 5, 4, 2]'),
      step('Compare 5 and 4', '5 > 4, inhe swap karo.', [1, 4, 5, 2], [1, 2], ['', 'swap', 'swap'], 'After swap: [1, 4, 5, 2]'),
      step('Compare 5 and 2', '5 > 2, swap. Is pass ka largest element end par pahunch gaya.', [1, 4, 2, 5], [2, 3], ['', '', 'swap', 'swap'], 'Pass 1: [1, 4, 2, 5]'),
      step('Finish the next pass', 'Remaining unsorted prefix ko compare karte raho; final order [1, 2, 4, 5] hai.', [1, 2, 4, 5], [1, 2], ['', 'sorted', 'sorted', 'sorted'], 'Sorted: [1, 2, 4, 5]'),
    ],
  }),
  'linked-list': () => ({
    kind: 'linked-list',
    title: 'Singly linked-list deletion',
    input: 'List: 10 → 20 → 30 · delete 20',
    steps: [
      step('Start from head', 'head pointer pehle node 10 ko point karta hai. Target 20 abhi aage hai.', [10, 20, 30], [0], ['head']),
      step('Find the previous node', '20 delete karne ke liye previous node 10 chahiye; uska next link rewire hoga.', [10, 20, 30], [0, 1], ['head', 'target']),
      step('Rewire the link', '10.next ko 20.next (node 30) par set karo; ab list 10 → 30 hai.', [10, 30], [0, 1], ['head', 'next']),
      step('Release removed node', 'Unlinked node 20 ki memory release karo. Head ab bhi 10 ko point karta hai.', [10, 30], [0], ['head'], 'List: 10 → 30 → null'),
    ],
  }),
};

const topicKinds: Record<string, VisualizerKind> = {
  'Pointers and References': 'pointers',
  'Dynamic Memory': 'dynamic-memory',
  Arrays: 'traversal',
  'Array Traversal and Operations': 'traversal',
  'Linear Search': 'linear-search',
  'Binary Search': 'binary-search',
  'Prefix Sum': 'prefix-sum',
  'Two Pointers': 'two-pointers',
  'Sliding Window': 'sliding-window',
  'Recursion Basics': 'recursion',
  'Singly Linked Lists': 'linked-list',
  'Bubble Sort': 'bubble-sort',
  'Bubble sort and early stop': 'bubble-sort',
};

export const visualizerKinds = Object.keys(definitions) as VisualizerKind[];
export function visualizerForTopic(topicName: string): VisualizerDefinition | undefined {
  const kind = topicKinds[topicName];
  return kind ? definitions[kind]() : undefined;
}
export function visualizerByKind(kind: VisualizerKind): VisualizerDefinition {
  return definitions[kind]();
}
