// 窗口/屏幕尺寸变化后重建当前场景。
// Phaser 的 Scale.RESIZE 只会改变画布大小，场景里的对象不会自动重新排版；
// 重建场景即可按新尺寸重新计算布局。GameScene 通过 getData 传回地图与进度。
export function installResizeRestart(scene, getData) {
  var layoutW = scene.scale.width
  var layoutH = scene.scale.height
  var timer = null

  var onResize = function () {
    // 生成随机关卡的进度弹窗仍在运行时，先不打断它
    if (scene.shouldSkipResizeRestart && scene.shouldSkipResizeRestart()) return
    if (timer) clearTimeout(timer)
    timer = setTimeout(function () {
      timer = null
      try {
        if (!scene.scene || !scene.scene.isActive()) return
        var cam = scene.cameras && scene.cameras.main
        if (cam && cam.fadeEffect && cam.fadeEffect.isRunning) return

        var w = scene.scale.width
        var h = scene.scale.height
        if (Math.abs(w - layoutW) < 4 && Math.abs(h - layoutH) < 4) return

        // 只处理方向变化或明显尺寸变化，忽略手机地址栏收起造成的小幅高度变化
        var orientationChanged = (w >= h) !== (layoutW >= layoutH)
        var widthChanged = Math.abs(w - layoutW) > layoutW * 0.15
        var heightChanged = Math.abs(h - layoutH) > layoutH * 0.25
        if (!orientationChanged && !widthChanged && !heightChanged) return

        var data = getData ? getData(scene) : undefined
        scene.scene.restart(data)
      } catch (e) {
        /* 尺寸变化期间场景可能已关闭，忽略 */
      }
    }, 250)
  }

  scene.scale.on('resize', onResize)
  scene.events.once('shutdown', function () {
    scene.scale.off('resize', onResize)
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  })
}
