// Sample each face once per round. A new round never starts with the previous face.
export function drawFace(bag, last, random = Math.random) {
  if (!bag.length) bag.push(1, 2, 3, 4, 5, 6)
  const choices = bag.filter((n) => n !== last)
  const face = choices[Math.floor(random() * choices.length)]
  bag.splice(bag.indexOf(face), 1)
  return face
}
