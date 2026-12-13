export type Crop={id:string;name:string;type:string;area:number;start:string;harvest:string;status:string}
export type Employee={id:string;name:string;role:string;payType:'Daily'|'Monthly';dailyWage:number;monthlySalary:number;joining:string;active:boolean}
export type Tx={id:string;date:string;kind:'Expense'|'Revenue';category:string;crop:string;party:string;amount:number;received:number;mode:string;notes:string}
export type Attendance={id:string;date:string;employee:string;crop:string;multiplier:number;wage:number;settled:boolean}
export type HomeExpense={id:string;date:string;category:string;amount:number;notes:string}
export type State={crops:Crop[];employees:Employee[];transactions:Tx[];attendance:Attendance[];home:HomeExpense[];settings:{business:string}}
export const emptyState:State={crops:[],employees:[],transactions:[],attendance:[],home:[],settings:{business:'NSN Farms'}}
