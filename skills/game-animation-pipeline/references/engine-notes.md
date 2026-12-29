# 動畫引擎驗證筆記

| 工具／版本 | 對照點 | 錯誤防線 |
|---|---|---|
| Godot 4.5 | AnimationPlayer 提供 clip；AnimationTree/StateMachine／BlendSpace 做混合；查 Root Motion track。 | 別讓動畫與 CharacterBody 同時改位移；匯入場景透過繼承或實例擴充，留意 reimport。 |
| Unity 6000.0 | Animator state、root transforms、OnAnimatorMove／import clip 設定需與 movement owner 同測。 | Animator 與 script 同時套位移會走兩次；依 project update mode 核對 callback 階段。 |
| Phaser 3.90.0 | Sheet／atlas clip 走呈現，Scene shutdown 後清 subscribe 與 timer。 | 避免用同一 global key 互蓋不同角色，處理一次性 listener 未播完就離場。 |
| Blender 4.5 LTS | 查 local axes、IK solver、constraints、pose library，輸出再匯入驗證。 | 目標 loader 未必支援原工具 constraints；保留原始 .blend，輸出烘焙副本與取樣設定。 |

- 合成窗口例：tick 20（前）不可取消；tick 24（內）可取消，舊 callback 不得再生效；tick 29（後）依規格處理。測邊界與同 tick hit priority。
- 繪圖由 0.14s 跳至 0.27s 時，仍按明確 gameplay 協定判定一次。另測舊 scene callback、退場、錯誤 frame、互斥狀態。
- 足底、單位比例、朝向測一個已知位移、一個 90° 轉向；in-place 與 root motion 結果分開。

來源：[Godot AnimationTree 4.5](https://docs.godotengine.org/en/4.5/tutorials/animation/animation_tree.html) · [Unity Animator 6000.0](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Animator-applyRootMotion.html) · [Phaser Animation Manager 3.90.0](https://phaser.io/oss/docs/api-documentation/3.90.0/class/animations-animationmanager) · [Blender IK 4.5](https://docs.blender.org/manual/en/4.5/animation/constraints/tracking/ik_solver.html)。
