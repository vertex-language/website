// title: Add, remove and sort items
// for: Vec, Vec.push, Vec.pop, Vec.retain, Vec.insert
package main

func main() {
    var queue = vec["write docs", "fix bug"]
    queue.push("ship release")
    queue.insert(0, "review PR")
    println("{:?}", queue)

    let last = queue.pop()
    println("popped {:?}, {} left", last, queue.len())

    queue.retain(func(task) { !task.contains("bug") })
    queue.sort()
    println("{:?}", queue)

    var nums = vec[5, 3, 5, 1, 3]
    nums.sort()
    nums.dedup()
    println("{:?}", nums)
}
