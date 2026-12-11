//***********javasript.js **************

// constructor = a special method for assigning properties automatically called when creating an object.
//

class Customer{
constructor(color, sculp, Date){
    this.color = color;
    this.sculp = sculp;
    this.Date = Date;
}

    Dye(){
        console.log("You Have Dye Your Hair!");
    }

    Treatment(){
        console.log("Your Hair Has Been Treated!");
    }
}

let Cus1 = new Customer("Blond", "Dry", "4 August 2023");
let Cus2 = new Customer("Black", "Smooth", "5 August 2023");

console.log(Cus1.color);
console.log(Cus1.sculp);
console.log(Cus1.Date);

console.log(Cus2.color);
console.log(Cus2.sculp);
console.log(Cus2.Date);




