import React from "react";

function Cards({ title, quantity, icon }) {
  return (
    <div>
      <div className="bg-muted/50 p-4 rounded-lg flex items-center justify-between mx-3 max-md:mx-1 max-md:mt-2 border">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-foreground text-2xl font-semibold">{quantity}</p>
        </div>
        <div className="text-3xl text-muted-foreground">{icon}</div>
      </div>
    </div>
  );
}

export default Cards;
