// Set verified shop details before a public launch. Empty values hide unverified links.
export const shop:{address:string;map:string;email:string;hours:string;sample:boolean}={
  address:'',map:'',email:'',hours:'',sample:true
}
export const drinks={
  Espresso:[
    ['Double Espresso',18,'A short, concentrated shot with a dark chocolate finish.','Double shot · 40 ml'],
    ['Americano',22,'Espresso over hot water. A longer cup with a clean finish.','Double shot · 180 ml'],
    ['Flat White',28,'A double shot under a thin layer of silky steamed milk.','Contains milk · 160 ml'],
    ['Cappuccino',26,'Equal parts espresso, steamed milk and airy foam.','Contains milk · 180 ml']
  ],
  Iced:[
    ['Cold Brew',30,'Slow extraction brings out the sweetness of the roast. Served over ice.','Black · 300 ml'],
    ['Iced Latte',32,'Cold milk and a double espresso poured over ice.','Contains milk · 300 ml'],
    ['Espresso Tonic',34,'A sharp tonic base, fresh orange peel and a floating shot.','Citrus · 300 ml']
  ],
  Signatures:[
    ['Power Shot',26,'A short espresso with orange zest and a touch of honey.','Honey · 60 ml'],
    ['Black Sesame Latte',38,'Toasted black sesame and espresso folded into warm milk.','Contains sesame and milk · 240 ml'],
    ['Pistachio Cloud',40,'An iced latte finished with a soft pistachio cream.','Contains nuts and milk · 300 ml']
  ]
} as const
