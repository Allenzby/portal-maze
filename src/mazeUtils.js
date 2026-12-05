// 理论最少步数：普通移动算1步，传送门互传算1步（BFS）
export function computeMinSteps(map) {
  var rows = map.length
  var cols = map[0].length
  var start = null
  var end = null
  var portals = []

  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      var ch = map[r][c]
      if (ch === 'S') start = { r: r, c: c }
      else if (ch === 'E') end = { r: r, c: c }
      else if (ch === '*') portals.push({ r: r, c: c })
    }
  }
  if (!start || !end) return 0

  var dist = {}
  dist[start.r + ',' + start.c] = 0
  var queue = [start]
  var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]

  while (queue.length > 0) {
    var cur = queue.shift()
    var curKey = cur.r + ',' + cur.c
    var d = dist[curKey]

    if (cur.r === end.r && cur.c === end.c) return d

    // 普通移动
    for (var i = 0; i < dirs.length; i++) {
      var nr = cur.r + dirs[i][0]
      var nc = cur.c + dirs[i][1]
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      if (map[nr][nc] === '#') continue
      var nk = nr + ',' + nc
      if (dist[nk] !== undefined) continue
      dist[nk] = d + 1
      queue.push({ r: nr, c: nc })
    }

    // 站在传送门上：可传送到任意其他传送门
    if (map[cur.r][cur.c] === '*') {
      for (var j = 0; j < portals.length; j++) {
        var pr = portals[j].r
        var pc = portals[j].c
        if (pr === cur.r && pc === cur.c) continue
        var pk = pr + ',' + pc
        if (dist[pk] !== undefined) continue
        dist[pk] = d + 1
        queue.push({ r: pr, c: pc })
      }
    }
  }

  return 0
}

// 最短路径（BFS + 前驱回溯）。返回节点数组 [{ r, c, portal }]
// portal=true 表示「由上一节点传送到达本节点」，其余为相邻普通移动
// from 可指定起点（默认从地图中的 S 出发），用于「从玩家当前位置重新规划」
export function computeShortestPath(map, from) {
  var rows = map.length
  var cols = map[0].length
  var start = null
  var end = null
  var portals = []

  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      var ch = map[r][c]
      if (ch === 'S') start = { r: r, c: c }
      else if (ch === 'E') end = { r: r, c: c }
      else if (ch === '*') portals.push({ r: r, c: c })
    }
  }
  if (from) start = { r: from.r, c: from.c }
  if (!start || !end) return []

  var startKey = start.r + ',' + start.c
  var endKey = end.r + ',' + end.c
  var dist = {}
  var prev = {}
  var queue = [start]
  var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  dist[startKey] = 0

  while (queue.length > 0) {
    var cur = queue.shift()
    var curKey = cur.r + ',' + cur.c
    var d = dist[curKey]
    if (curKey === endKey) break

    for (var i = 0; i < dirs.length; i++) {
      var nr = cur.r + dirs[i][0]
      var nc = cur.c + dirs[i][1]
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      if (map[nr][nc] === '#') continue
      var nk = nr + ',' + nc
      if (dist[nk] !== undefined) continue
      dist[nk] = d + 1
      prev[nk] = { key: curKey, portal: false }
      queue.push({ r: nr, c: nc })
    }

    if (map[cur.r][cur.c] === '*') {
      for (var j = 0; j < portals.length; j++) {
        var pr = portals[j].r
        var pc = portals[j].c
        if (pr === cur.r && pc === cur.c) continue
        var pk = pr + ',' + pc
        if (dist[pk] !== undefined) continue
        dist[pk] = d + 1
        prev[pk] = { key: curKey, portal: true }
        queue.push({ r: pr, c: pc })
      }
    }
  }

  if (dist[endKey] === undefined) return []

  var path = []
  var k = endKey
  while (k !== undefined) {
    var parts = k.split(',')
    var node = { r: parseInt(parts[0], 10), c: parseInt(parts[1], 10), portal: false }
    var info = prev[k]
    if (info) node.portal = info.portal
    path.unshift(node)
    if (!info) break
    k = info.key
  }
  return path
}
