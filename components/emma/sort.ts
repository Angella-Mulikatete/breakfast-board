import type { Row, Sort, Status } from "./types";

export function compare(a: Row, b: Row, sort: Sort) {
  if (!sort) {
    return statusOrder(a.status) - statusOrder(b.status) || a.personName.localeCompare(b.personName);
  }
  const sign = sort.dir === "asc" ? 1 : -1;
  switch (sort.key) {
    case "name":
      return sign * a.personName.localeCompare(b.personName);
    case "time":
      return sign * (a._creationTime - b._creationTime);
    case "total":
      return sign * (a.total - b.total);
    case "cash":
      return sign * (a.cashGiven - b.cashGiven);
    case "change":
      return sign * (a.changeDue - b.changeDue);
  }
}

function statusOrder(status: Status) {
  return { ordered: 0, bought: 1, delivered: 2 }[status];
}
