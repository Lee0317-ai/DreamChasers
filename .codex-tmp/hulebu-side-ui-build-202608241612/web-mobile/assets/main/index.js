System.register("chunks:///_virtual/BoardLayerBinder.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './HulebuSampleSceneModel.ts', './HulebuTileSpriteCatalog.ts', './HulebuSpriteSafety.ts'], function (exports) {
  var _applyDecoratedDescriptor, _inheritsLoose, _initializerDefineProperty, _assertThisInitialized, cclegacy, _decorator, Color, Node, Vec3, UITransform, Graphics, Label, Button, Sprite, Vec2, game, Rect, BlockInputEvents, UIOpacity, Component, resolveHulebuRuntimeLayout, centerLayoutX, centerLayoutY, scaleLayoutValue, HulebuTileSpriteCatalog, safeApplySpriteFrame;
  return {
    setters: [function (module) {
      _applyDecoratedDescriptor = module.applyDecoratedDescriptor;
      _inheritsLoose = module.inheritsLoose;
      _initializerDefineProperty = module.initializerDefineProperty;
      _assertThisInitialized = module.assertThisInitialized;
    }, function (module) {
      cclegacy = module.cclegacy;
      _decorator = module._decorator;
      Color = module.Color;
      Node = module.Node;
      Vec3 = module.Vec3;
      UITransform = module.UITransform;
      Graphics = module.Graphics;
      Label = module.Label;
      Button = module.Button;
      Sprite = module.Sprite;
      Vec2 = module.Vec2;
      game = module.game;
      Rect = module.Rect;
      BlockInputEvents = module.BlockInputEvents;
      UIOpacity = module.UIOpacity;
      Component = module.Component;
    }, function (module) {
      resolveHulebuRuntimeLayout = module.resolveHulebuRuntimeLayout;
      centerLayoutX = module.centerLayoutX;
      centerLayoutY = module.centerLayoutY;
      scaleLayoutValue = module.scaleLayoutValue;
    }, function (module) {
      HulebuTileSpriteCatalog = module.HulebuTileSpriteCatalog;
    }, function (module) {
      safeApplySpriteFrame = module.safeApplySpriteFrame;
    }],
    execute: function () {
      var _dec, _dec2, _class, _class2, _descriptor;
      cclegacy._RF.push({}, "a582fI7KUBCa6fW7AdN58aS", "BoardLayerBinder", undefined);
      var ccclass = _decorator.ccclass,
        property = _decorator.property;
      var TILE_WIDTH = 32;
      var TILE_HEIGHT = 43;
      var TILE_FACE_COLOR = new Color(255, 249, 236, 255);
      var TILE_SIDE_COLOR = new Color(32, 118, 84, 255);
      var TILE_LOCKED_FACE_COLOR = new Color(122, 132, 124, 255);
      var TILE_STROKE_COLOR = new Color(191, 133, 67, 255);
      var TILE_STACK_HINT_COLOR = new Color(36, 112, 80, 210);
      var TILE_STACK_HINT_STROKE = new Color(245, 221, 174, 230);
      var TILE_TOP_LAYER_THRESHOLD = 2;
      var TILE_TOP_SCALE_BOOST = 1.04;
      var TILE_TOP_STROKE_GLOW = new Color(244, 192, 74, 255);
      var TILE_TOP_SIDE_COLOR = new Color(10, 79, 64, 255);
      var TILE_TOP_FACE_COLOR = new Color(255, 252, 242, 255);
      var TILE_ACTIVE_SPRITE_COLOR = new Color(255, 255, 255, 255);
      var TILE_LOW_LAYER_OPACITY = 210;
      var TILE_LOCK_OVERLAP_THRESHOLD = 0.08;
      var BoardLayerBinder = exports('BoardLayerBinder', (_dec = ccclass("BoardLayerBinder"), _dec2 = property(Node), _dec(_class = (_class2 = /*#__PURE__*/function (_Component) {
        _inheritsLoose(BoardLayerBinder, _Component);
        function BoardLayerBinder() {
          var _this;
          for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
            args[_key] = arguments[_key];
          }
          _this = _Component.call.apply(_Component, [this].concat(args)) || this;
          _initializerDefineProperty(_this, "tilePool", _descriptor, _assertThisInitialized(_this));
          _this.looseTilePool = null;
          _this.tileClickHandler = null;
          _this.tileSpriteCatalog = new HulebuTileSpriteCatalog();
          _this.pendingSpriteKeys = new WeakMap();
          _this.currentTiles = [];
          _this.canvasPointerEndHandler = function (event) {
            return _this.handleCanvasPointerEnd(event);
          };
          _this.lastAcceptedPointerAt = 0;
          return _this;
        }
        var _proto = BoardLayerBinder.prototype;
        _proto.onLoad = function onLoad() {
          this.ensureBoardHitArea();
          this.node.on(Node.EventType.TOUCH_END, this.handleBoardPointerEnd, this);
          this.node.on(Node.EventType.MOUSE_UP, this.handleBoardPointerEnd, this);
          this.bindCanvasPointerEvents();
        };
        _proto.onDestroy = function onDestroy() {
          this.node.off(Node.EventType.TOUCH_END, this.handleBoardPointerEnd, this);
          this.node.off(Node.EventType.MOUSE_UP, this.handleBoardPointerEnd, this);
          this.unbindCanvasPointerEvents();
        };
        _proto.setTileClickHandler = function setTileClickHandler(handler) {
          this.tileClickHandler = handler;
        };
        _proto.applyBoardNodes = function applyBoardNodes(nodes) {
          var _this2 = this;
          var layout = resolveHulebuRuntimeLayout();
          var root = this.ensureTilePool();
          var looseRoot = this.ensureLooseTilePool();
          this.ensureBoardHitArea();
          root.active = true;
          looseRoot.active = true;
          this.drawLooseTileZone(nodes, layout, looseRoot);
          this.currentTiles.length = 0;
          root.children.forEach(function (child) {
            child.active = false;
          });
          looseRoot.children.forEach(function (child) {
            child.active = false;
          });
          var mountainIndex = 0;
          var looseIndex = 0;
          nodes.forEach(function (model) {
            var _targetRoot$children$;
            var isLoose = model.displayZone === "loose";
            var targetRoot = isLoose ? looseRoot : root;
            var index = isLoose ? looseIndex : mountainIndex;
            var child = (_targetRoot$children$ = targetRoot.children[index]) != null ? _targetRoot$children$ : _this2.createTileNode(targetRoot, layout.scale);
            if (isLoose) {
              looseIndex += 1;
            } else {
              mountainIndex += 1;
            }
            child.name = model.name;
            child.active = true;
            var renderZ = isLoose ? index + 1 : model.zIndex;
            child.setPosition(new Vec3(centerLayoutX(model.position.x, layout), centerLayoutY(model.position.y, layout), renderZ));
            child.setSiblingIndex(index);
            _this2.currentTiles.push({
              node: child,
              model: model
            });
          });
          this.currentTiles.forEach(function (_ref) {
            var _model$visualScale;
            var node = _ref.node,
              model = _ref.model;
            var selectable = model.interactable && !model.dimmed && !_this2.isTileCoveredByHigherTile(node, model);
            _this2.applyTileVisual(node, model, layout.scale * ((_model$visualScale = model.visualScale) != null ? _model$visualScale : 1), selectable);
            _this2.bindTileClick(node);
          });
        };
        _proto.ensureTilePool = function ensureTilePool() {
          var _this$tilePool;
          var existing = (_this$tilePool = this.tilePool) != null ? _this$tilePool : this.node.getChildByName("TilePool");
          if (existing) {
            this.tilePool = existing;
            return existing;
          }
          var root = new Node("TilePool");
          root.layer = this.node.layer;
          this.node.addChild(root);
          this.tilePool = root;
          return root;
        };
        _proto.ensureLooseTilePool = function ensureLooseTilePool() {
          var _this$looseTilePool;
          var existing = (_this$looseTilePool = this.looseTilePool) != null ? _this$looseTilePool : this.node.getChildByName("LooseTilePool");
          if (existing) {
            this.looseTilePool = existing;
            return existing;
          }
          var root = new Node("LooseTilePool");
          root.layer = this.node.layer;
          this.node.addChild(root);
          this.looseTilePool = root;
          return root;
        };
        _proto.drawLooseTileZone = function drawLooseTileZone(nodes, layout, looseRoot) {
          var _this$node$getChildBy, _panel$getComponent, _panel$getComponent2, _panel$getChildByName, _labelNode$getCompone, _labelNode$getCompone2;
          var looseNodes = nodes.filter(function (node) {
            return node.displayZone === "loose";
          });
          var panel = (_this$node$getChildBy = this.node.getChildByName("ShakeLoosePoolBackdrop")) != null ? _this$node$getChildBy : new Node("ShakeLoosePoolBackdrop");
          panel.layer = this.node.layer;
          if (!panel.parent) {
            this.node.addChild(panel);
          }
          panel.active = looseNodes.length > 0;
          if (looseNodes.length === 0) {
            return;
          }
          var tileWidth = scaleLayoutValue(TILE_WIDTH, layout.scale);
          var tileHeight = scaleLayoutValue(TILE_HEIGHT, layout.scale);
          var xs = looseNodes.map(function (node) {
            return node.position.x;
          });
          var ys = looseNodes.map(function (node) {
            return node.position.y;
          });
          var width = Math.max(scaleLayoutValue(72, layout.scale), Math.max.apply(Math, xs) - Math.min.apply(Math, xs) + tileWidth + scaleLayoutValue(18, layout.scale));
          var height = Math.max(scaleLayoutValue(78, layout.scale), Math.max.apply(Math, ys) - Math.min.apply(Math, ys) + tileHeight + scaleLayoutValue(30, layout.scale));
          var centerX = (Math.min.apply(Math, xs) + Math.max.apply(Math, xs)) / 2;
          var centerY = (Math.min.apply(Math, ys) + Math.max.apply(Math, ys)) / 2 + scaleLayoutValue(6, layout.scale);
          panel.setPosition(new Vec3(centerLayoutX(centerX, layout), centerLayoutY(centerY, layout), -10));
          var transform = (_panel$getComponent = panel.getComponent(UITransform)) != null ? _panel$getComponent : panel.addComponent(UITransform);
          transform.setContentSize(width, height);
          var graphics = (_panel$getComponent2 = panel.getComponent(Graphics)) != null ? _panel$getComponent2 : panel.addComponent(Graphics);
          graphics.clear();
          graphics.fillColor = new Color(7, 64, 50, 205);
          graphics.strokeColor = TILE_STROKE_COLOR;
          graphics.lineWidth = scaleLayoutValue(2, layout.scale);
          graphics.roundRect(-width / 2, -height / 2, width, height, scaleLayoutValue(8, layout.scale));
          graphics.fill();
          graphics.stroke();
          var labelNode = (_panel$getChildByName = panel.getChildByName("Title")) != null ? _panel$getChildByName : new Node("Title");
          labelNode.layer = panel.layer;
          if (!labelNode.parent) {
            panel.addChild(labelNode);
          }
          labelNode.setPosition(new Vec3(0, height / 2 - scaleLayoutValue(11, layout.scale), 1));
          var labelTransform = (_labelNode$getCompone = labelNode.getComponent(UITransform)) != null ? _labelNode$getCompone : labelNode.addComponent(UITransform);
          labelTransform.setContentSize(width, scaleLayoutValue(18, layout.scale));
          var label = (_labelNode$getCompone2 = labelNode.getComponent(Label)) != null ? _labelNode$getCompone2 : labelNode.addComponent(Label);
          label.string = "\u9707\u843D\u724C\u533A " + looseNodes.length;
          label.fontSize = scaleLayoutValue(11, layout.scale);
          label.lineHeight = scaleLayoutValue(14, layout.scale);
          label.horizontalAlign = Label.HorizontalAlign.CENTER;
          label.verticalAlign = Label.VerticalAlign.CENTER;
          label.color = new Color(250, 226, 171, 255);
          panel.setSiblingIndex(Math.max(0, looseRoot.getSiblingIndex()));
          looseRoot.setSiblingIndex(this.node.children.length - 1);
        };
        _proto.createTileNode = function createTileNode(parent, scale) {
          if (scale === void 0) {
            scale = 1;
          }
          var tile = new Node("Tile");
          tile.layer = parent.layer;
          parent.addChild(tile);
          tile.addComponent(UITransform).setContentSize(scaleLayoutValue(TILE_WIDTH, scale), scaleLayoutValue(TILE_HEIGHT, scale));
          tile.addComponent(Graphics);
          var labelNode = new Node("Label");
          labelNode.layer = parent.layer;
          tile.addChild(labelNode);
          labelNode.addComponent(UITransform).setContentSize(scaleLayoutValue(TILE_WIDTH, scale), scaleLayoutValue(TILE_HEIGHT, scale));
          var label = labelNode.addComponent(Label);
          label.fontSize = scaleLayoutValue(18, scale);
          label.lineHeight = scaleLayoutValue(22, scale);
          label.horizontalAlign = Label.HorizontalAlign.CENTER;
          label.verticalAlign = Label.VerticalAlign.CENTER;
          label.color = new Color(42, 32, 24, 255);
          return tile;
        };
        _proto.applyTileVisual = function applyTileVisual(node, model, scale, selectable) {
          var _node$getComponent, _node$getComponentInC;
          var isTopLayer = selectable && model.zIndex >= TILE_TOP_LAYER_THRESHOLD;
          var isLowLayer = model.zIndex === 0 && model.stackDepth && model.stackDepth > 1;
          var layerScale = isTopLayer ? scale * TILE_TOP_SCALE_BOOST : scale;
          var width = scaleLayoutValue(TILE_WIDTH, layerScale);
          var height = scaleLayoutValue(TILE_HEIGHT, layerScale);
          var uiTransform = node.getComponent(UITransform);
          if (!uiTransform) {
            uiTransform = node.addComponent(UITransform);
          }
          uiTransform.setContentSize(width, height);
          var graphics = (_node$getComponent = node.getComponent(Graphics)) != null ? _node$getComponent : node.addComponent(Graphics);
          this.drawTileFace(graphics, width, height, selectable, scale, isTopLayer);
          var label = (_node$getComponentInC = node.getComponentInChildren(Label)) != null ? _node$getComponentInC : this.createTileLabel(node, scale);
          label.string = "";
          label.node.active = false;
          this.applyTileSprite(node, model, layerScale, label, selectable);
          var existingBtn = node.getComponent(Button);
          if (existingBtn) {
            node.removeComponent(existingBtn);
          }
          this.configureTileInputBlocker(node);
          if (selectable) {
            this.setOpacity(node, 255);
          } else {
            this.setOpacity(node, TILE_LOW_LAYER_OPACITY);
          }
        };
        _proto.applyTileSprite = function applyTileSprite(node, model, scale, label, selectable) {
          var _artNode$getComponent,
            _this3 = this;
          var artNode = this.ensureTileArtNode(node, scale);
          var sprite = (_artNode$getComponent = artNode.getComponent(Sprite)) != null ? _artNode$getComponent : artNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.spriteFrame = null;
          sprite.color = TILE_ACTIVE_SPRITE_COLOR;
          artNode.active = false;
          label.node.active = true;
          var tileKey = selectable ? model.prefabKey : "tile.back";
          var spriteRequestKey = model.prefabKey + ":" + (selectable ? "face" : "back");
          this.pendingSpriteKeys.set(node, spriteRequestKey);
          this.tileSpriteCatalog.loadTileSpriteFrame(tileKey, function (spriteFrame) {
            if (_this3.pendingSpriteKeys.get(node) !== spriteRequestKey || !spriteFrame) {
              return;
            }
            if (!safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
              return;
            }
            _this3.clearProgrammaticTileFace(node);
            sprite.color = TILE_ACTIVE_SPRITE_COLOR;
            artNode.active = true;
            label.node.active = false;
          });
        };
        _proto.clearProgrammaticTileFace = function clearProgrammaticTileFace(node) {
          var _node$getComponent2;
          (_node$getComponent2 = node.getComponent(Graphics)) == null || _node$getComponent2.clear();
        };
        _proto.ensureTileArtNode = function ensureTileArtNode(parent, scale) {
          var width = scaleLayoutValue(TILE_WIDTH, scale);
          var height = scaleLayoutValue(TILE_HEIGHT, scale);
          var artNode = parent.getChildByName("TileArt");
          if (!artNode) {
            artNode = new Node("TileArt");
            artNode.layer = parent.layer;
            parent.addChild(artNode);
          }
          var uiTransform = artNode.getComponent(UITransform);
          if (!uiTransform) {
            uiTransform = artNode.addComponent(UITransform);
          }
          uiTransform.setContentSize(width, height);
          return artNode;
        };
        _proto.drawStackDepthHint = function drawStackDepthHint(parent, stackDepth, scale) {
          var _hintNode$getComponen;
          var hintNode = this.ensureStackDepthHintNode(parent, scale);
          var graphics = (_hintNode$getComponen = hintNode.getComponent(Graphics)) != null ? _hintNode$getComponen : hintNode.addComponent(Graphics);
          var hiddenLayers = Math.max(0, stackDepth - 1);
          graphics.clear();
          if (hiddenLayers <= 0) {
            hintNode.active = false;
            return;
          }
          hintNode.active = true;
          var badgeSize = scaleLayoutValue(16, scale);
          var badgeX = scaleLayoutValue(TILE_WIDTH, scale) / 2 - scaleLayoutValue(2, scale);
          var badgeY = scaleLayoutValue(TILE_HEIGHT, scale) / 2 - scaleLayoutValue(2, scale);
          graphics.fillColor = new Color(244, 192, 74, 255);
          graphics.strokeColor = new Color(120, 72, 29, 255);
          graphics.lineWidth = scaleLayoutValue(1, scale);
          graphics.circle(badgeX - badgeSize / 2, badgeY - badgeSize / 2, badgeSize / 2);
          graphics.fill();
          graphics.stroke();
          var labelNode = hintNode.getChildByName("StackDepthLabel");
          if (labelNode) {
            var label = labelNode.getComponent(Label);
            if (label) {
              label.string = String(hiddenLayers);
            }
          }
        };
        _proto.ensureStackDepthHintNode = function ensureStackDepthHintNode(parent, scale) {
          var width = scaleLayoutValue(TILE_WIDTH, scale);
          var height = scaleLayoutValue(TILE_HEIGHT, scale);
          var hintNode = parent.getChildByName("StackDepthHint");
          if (!hintNode) {
            hintNode = new Node("StackDepthHint");
            hintNode.layer = parent.layer;
            parent.addChild(hintNode);
            hintNode.addComponent(Graphics);
            var _labelNode = new Node("StackDepthLabel");
            _labelNode.layer = parent.layer;
            hintNode.addChild(_labelNode);
            var labelTransform = _labelNode.addComponent(UITransform);
            labelTransform.setContentSize(width, height);
            var label = _labelNode.addComponent(Label);
            label.fontSize = scaleLayoutValue(10, scale);
            label.lineHeight = scaleLayoutValue(12, scale);
            label.horizontalAlign = Label.HorizontalAlign.CENTER;
            label.verticalAlign = Label.VerticalAlign.CENTER;
            label.color = new Color(42, 32, 24, 255);
          }
          var uiTransform = hintNode.getComponent(UITransform);
          if (!uiTransform) {
            uiTransform = hintNode.addComponent(UITransform);
          }
          uiTransform.setContentSize(width, height);
          var badgeSize = scaleLayoutValue(16, scale);
          var labelNode = hintNode.getChildByName("StackDepthLabel");
          if (labelNode) {
            labelNode.setPosition(new Vec3(width / 2 - scaleLayoutValue(2, scale) - badgeSize / 2, height / 2 - scaleLayoutValue(2, scale) - badgeSize / 2, 0));
            var _label = labelNode.getComponent(Label);
            if (_label) {
              _label.fontSize = scaleLayoutValue(10, scale);
              _label.lineHeight = scaleLayoutValue(12, scale);
            }
          }
          return hintNode;
        };
        _proto.bindTileClick = function bindTileClick(node) {
          node.targetOff(this);
        };
        _proto.isTileCurrentlySelectable = function isTileCurrentlySelectable(node, model, uiPoint) {
          if (!model.interactable || model.dimmed || !node.activeInHierarchy) {
            return false;
          }
          var tileRect = this.getTileEventRect(model);
          if (!tileRect || !tileRect.contains(uiPoint)) {
            return false;
          }
          return !this.isTileCoveredByHigherTile(node, model);
        };
        _proto.isTileCoveredByHigherTile = function isTileCoveredByHigherTile(node, model) {
          var _this4 = this;
          var tileRect = this.getTileEventRect(model);
          return this.currentTiles.some(function (_ref2) {
            var candidateNode = _ref2.node,
              candidateModel = _ref2.model;
            if (candidateNode === node || !candidateNode.activeInHierarchy || candidateModel.zIndex <= model.zIndex) {
              return false;
            }
            var candidateRect = _this4.getTileEventRect(candidateModel);
            return Boolean(candidateRect && _this4.getOverlapRatio(tileRect, candidateRect) >= TILE_LOCK_OVERLAP_THRESHOLD);
          });
        };
        _proto.handleBoardPointerEnd = function handleBoardPointerEnd(event) {
          var uiPoint = this.getBoardPointerUiLocation(event);
          if (!this.selectTileAtUiPoint(uiPoint)) {
            return;
          }
          event.propagationStopped = true;
        };
        _proto.handleCanvasPointerEnd = function handleCanvasPointerEnd(event) {
          var uiPoint = this.getCanvasPointerLayoutLocation(event);
          if (!uiPoint || !this.selectTileAtUiPoint(uiPoint)) {
            return;
          }
          event.preventDefault();
          event.stopPropagation();
        };
        _proto.selectTileAtUiPoint = function selectTileAtUiPoint(uiPoint) {
          var _this5 = this,
            _this$tileClickHandle;
          var hitTile = this.currentTiles.filter(function (_ref3) {
            var node = _ref3.node,
              model = _ref3.model;
            return node.activeInHierarchy && _this5.getTileEventRect(model).contains(uiPoint);
          }).sort(function (left, right) {
            var siblingDelta = right.node.getSiblingIndex() - left.node.getSiblingIndex();
            return siblingDelta !== 0 ? siblingDelta : right.model.zIndex - left.model.zIndex;
          })[0];
          if (!hitTile) {
            return false;
          }
          if (!this.isTileCurrentlySelectable(hitTile.node, hitTile.model, uiPoint)) {
            return true;
          }
          if (!this.acceptPointerSelection()) {
            return true;
          }
          (_this$tileClickHandle = this.tileClickHandler) == null || _this$tileClickHandle.call(this, hitTile.model.tileId);
          return true;
        };
        _proto.getBoardPointerUiLocation = function getBoardPointerUiLocation(event) {
          var _ref4, _pointerEvent$getUILo;
          var pointerEvent = event;
          return (_ref4 = (_pointerEvent$getUILo = pointerEvent.getUILocation == null ? void 0 : pointerEvent.getUILocation()) != null ? _pointerEvent$getUILo : pointerEvent.getLocation == null ? void 0 : pointerEvent.getLocation()) != null ? _ref4 : new Vec2();
        };
        _proto.bindCanvasPointerEvents = function bindCanvasPointerEvents() {
          var _game$canvas, _game$canvas2, _game$canvas3;
          (_game$canvas = game.canvas) == null || _game$canvas.addEventListener("pointerup", this.canvasPointerEndHandler);
          (_game$canvas2 = game.canvas) == null || _game$canvas2.addEventListener("mouseup", this.canvasPointerEndHandler);
          (_game$canvas3 = game.canvas) == null || _game$canvas3.addEventListener("touchend", this.canvasPointerEndHandler);
        };
        _proto.unbindCanvasPointerEvents = function unbindCanvasPointerEvents() {
          var _game$canvas4, _game$canvas5, _game$canvas6;
          (_game$canvas4 = game.canvas) == null || _game$canvas4.removeEventListener("pointerup", this.canvasPointerEndHandler);
          (_game$canvas5 = game.canvas) == null || _game$canvas5.removeEventListener("mouseup", this.canvasPointerEndHandler);
          (_game$canvas6 = game.canvas) == null || _game$canvas6.removeEventListener("touchend", this.canvasPointerEndHandler);
        };
        _proto.getCanvasPointerLayoutLocation = function getCanvasPointerLayoutLocation(event) {
          var canvas = game.canvas;
          if (!canvas) {
            return null;
          }
          var pointer = this.getCanvasPointerClientPosition(event);
          if (!pointer) {
            return null;
          }
          var rect = canvas.getBoundingClientRect();
          var layout = resolveHulebuRuntimeLayout();
          var scale = rect.width / layout.width;
          if (!Number.isFinite(scale) || scale <= 0) {
            return null;
          }
          return new Vec2((pointer.x - rect.left - rect.width / 2) / scale + layout.width / 2, (pointer.y - rect.top - rect.height / 2) / scale + layout.height / 2);
        };
        _proto.getCanvasPointerClientPosition = function getCanvasPointerClientPosition(event) {
          if ("changedTouches" in event && event.changedTouches.length > 0) {
            var touch = event.changedTouches[0];
            return new Vec2(touch.clientX, touch.clientY);
          }
          if ("clientX" in event && "clientY" in event) {
            return new Vec2(event.clientX, event.clientY);
          }
          return null;
        };
        _proto.acceptPointerSelection = function acceptPointerSelection() {
          var now = Date.now();
          if (now - this.lastAcceptedPointerAt < 80) {
            return false;
          }
          this.lastAcceptedPointerAt = now;
          return true;
        };
        _proto.ensureBoardHitArea = function ensureBoardHitArea() {
          var _this$node$getCompone;
          var layout = resolveHulebuRuntimeLayout();
          var transform = (_this$node$getCompone = this.node.getComponent(UITransform)) != null ? _this$node$getCompone : this.node.addComponent(UITransform);
          transform.setContentSize(layout.width, layout.height);
        };
        _proto.getTileEventRect = function getTileEventRect(model) {
          var _model$visualScale2;
          var layout = resolveHulebuRuntimeLayout();
          var isTopLayer = model.interactable && model.zIndex >= TILE_TOP_LAYER_THRESHOLD;
          var baseScale = layout.scale * ((_model$visualScale2 = model.visualScale) != null ? _model$visualScale2 : 1);
          var layerScale = isTopLayer ? baseScale * TILE_TOP_SCALE_BOOST : baseScale;
          var width = scaleLayoutValue(TILE_WIDTH, layerScale);
          var height = scaleLayoutValue(TILE_HEIGHT, layerScale);
          var centerX = model.position.x;
          var centerY = layout.height - model.position.y;
          return new Rect(centerX - width / 2, centerY - height / 2, width, height);
        };
        _proto.getOverlapRatio = function getOverlapRatio(target, blocker) {
          var left = Math.max(target.xMin, blocker.xMin);
          var right = Math.min(target.xMax, blocker.xMax);
          var bottom = Math.max(target.yMin, blocker.yMin);
          var top = Math.min(target.yMax, blocker.yMax);
          var width = Math.max(0, right - left);
          var height = Math.max(0, top - bottom);
          var targetArea = Math.max(1, target.width * target.height);
          return width * height / targetArea;
        };
        _proto.configureTileInputBlocker = function configureTileInputBlocker(node) {
          var _node$getComponent3;
          var blocker = (_node$getComponent3 = node.getComponent(BlockInputEvents)) != null ? _node$getComponent3 : node.addComponent(BlockInputEvents);
          blocker.enabled = false;
        };
        _proto.drawTileFace = function drawTileFace(graphics, width, height, interactable, scale, isTopLayer) {
          if (isTopLayer === void 0) {
            isTopLayer = false;
          }
          var sideOffset = scaleLayoutValue(6, scale);
          var radius = scaleLayoutValue(8, scale);
          graphics.clear();
          graphics.fillColor = isTopLayer ? TILE_TOP_SIDE_COLOR : TILE_SIDE_COLOR;
          graphics.strokeColor = new Color(19, 82, 61, 255);
          graphics.lineWidth = scaleLayoutValue(2, scale);
          graphics.roundRect(-width / 2, -height / 2 - sideOffset, width, height, radius);
          graphics.fill();
          graphics.stroke();
          graphics.fillColor = interactable ? isTopLayer ? TILE_TOP_FACE_COLOR : TILE_FACE_COLOR : TILE_LOCKED_FACE_COLOR;
          graphics.strokeColor = isTopLayer ? TILE_TOP_STROKE_GLOW : interactable ? TILE_STROKE_COLOR : new Color(114, 122, 112, 255);
          graphics.lineWidth = scaleLayoutValue(isTopLayer ? 5 : 4, scale);
          graphics.roundRect(-width / 2, -height / 2, width, height, radius);
          graphics.fill();
          graphics.stroke();
        };
        _proto.createTileLabel = function createTileLabel(parent, scale) {
          var labelNode = new Node("Label");
          labelNode.layer = parent.layer;
          parent.addChild(labelNode);
          labelNode.addComponent(UITransform).setContentSize(scaleLayoutValue(TILE_WIDTH, scale), scaleLayoutValue(TILE_HEIGHT, scale));
          var label = labelNode.addComponent(Label);
          label.fontSize = scaleLayoutValue(18, scale);
          label.lineHeight = scaleLayoutValue(22, scale);
          label.horizontalAlign = Label.HorizontalAlign.CENTER;
          label.verticalAlign = Label.VerticalAlign.CENTER;
          return label;
        };
        _proto.setOpacity = function setOpacity(node, opacity) {
          var uiOpacity = node.getComponent(UIOpacity);
          if (!uiOpacity) {
            uiOpacity = node.addComponent(UIOpacity);
          }
          uiOpacity.opacity = opacity;
        };
        return BoardLayerBinder;
      }(Component), _descriptor = _applyDecoratedDescriptor(_class2.prototype, "tilePool", [_dec2], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _class2)) || _class));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/ComboBarBinder.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './HulebuSampleSceneModel.ts', './HulebuSpriteSafety.ts', './HulebuFormalUiCatalog.ts', './HulebuPortraitLayout.ts'], function (exports) {
  var _applyDecoratedDescriptor, _inheritsLoose, _initializerDefineProperty, _assertThisInitialized, cclegacy, _decorator, Node, Vec3, Button, Label, UITransform, Graphics, Color, Sprite, resources, SpriteFrame, Component, centerLayoutX, centerLayoutY, scaleLayoutValue, resolveHulebuRuntimeLayout, safeApplySpriteFrame, HULEBU_FORMAL_UI_SPRITES, resolveHulebuPortraitZones;
  return {
    setters: [function (module) {
      _applyDecoratedDescriptor = module.applyDecoratedDescriptor;
      _inheritsLoose = module.inheritsLoose;
      _initializerDefineProperty = module.initializerDefineProperty;
      _assertThisInitialized = module.assertThisInitialized;
    }, function (module) {
      cclegacy = module.cclegacy;
      _decorator = module._decorator;
      Node = module.Node;
      Vec3 = module.Vec3;
      Button = module.Button;
      Label = module.Label;
      UITransform = module.UITransform;
      Graphics = module.Graphics;
      Color = module.Color;
      Sprite = module.Sprite;
      resources = module.resources;
      SpriteFrame = module.SpriteFrame;
      Component = module.Component;
    }, function (module) {
      centerLayoutX = module.centerLayoutX;
      centerLayoutY = module.centerLayoutY;
      scaleLayoutValue = module.scaleLayoutValue;
      resolveHulebuRuntimeLayout = module.resolveHulebuRuntimeLayout;
    }, function (module) {
      safeApplySpriteFrame = module.safeApplySpriteFrame;
    }, function (module) {
      HULEBU_FORMAL_UI_SPRITES = module.HULEBU_FORMAL_UI_SPRITES;
    }, function (module) {
      resolveHulebuPortraitZones = module.resolveHulebuPortraitZones;
    }],
    execute: function () {
      var _dec, _dec2, _class, _class2, _descriptor;
      cclegacy._RF.push({}, "20aeej0tdpNZIuvJzt8Mvqx", "ComboBarBinder", undefined);
      var ccclass = _decorator.ccclass,
        property = _decorator.property;
      var COMBO_WIDTH = 66;
      var COMBO_HEIGHT = 50;
      var COMBO_GAP = 5;
      var COMBO_LABELS = {
        hu: "胡",
        gang: "杠",
        peng: "碰",
        chi: "吃",
        bugang: "补杠"
      };
      var COMBO_BUTTON_SPRITES = {
        hu: {
          active: HULEBU_FORMAL_UI_SPRITES.actions.hu.active,
          disabled: HULEBU_FORMAL_UI_SPRITES.actions.hu.disabled
        },
        gang: {
          active: HULEBU_FORMAL_UI_SPRITES.actions.gang.active,
          disabled: HULEBU_FORMAL_UI_SPRITES.actions.gang.disabled
        },
        peng: {
          active: HULEBU_FORMAL_UI_SPRITES.actions.peng.active,
          disabled: HULEBU_FORMAL_UI_SPRITES.actions.peng.disabled
        },
        chi: {
          active: HULEBU_FORMAL_UI_SPRITES.actions.chi.active,
          disabled: HULEBU_FORMAL_UI_SPRITES.actions.chi.disabled
        },
        bugang: {
          active: HULEBU_FORMAL_UI_SPRITES.actions.bugang.active,
          disabled: HULEBU_FORMAL_UI_SPRITES.actions.bugang.disabled
        }
      };
      var ComboBarBinder = exports('ComboBarBinder', (_dec = ccclass("ComboBarBinder"), _dec2 = property([Node]), _dec(_class = (_class2 = /*#__PURE__*/function (_Component) {
        _inheritsLoose(ComboBarBinder, _Component);
        function ComboBarBinder() {
          var _this;
          for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
            args[_key] = arguments[_key];
          }
          _this = _Component.call.apply(_Component, [this].concat(args)) || this;
          _initializerDefineProperty(_this, "comboButtons", _descriptor, _assertThisInitialized(_this));
          _this.comboClickHandler = null;
          _this.comboTouchHandlers = new WeakMap();
          _this.pendingSpritePaths = new WeakMap();
          return _this;
        }
        var _proto = ComboBarBinder.prototype;
        _proto.setComboClickHandler = function setComboClickHandler(handler) {
          this.comboClickHandler = handler;
        };
        _proto.applyComboControls = function applyComboControls(controls) {
          var _this2 = this;
          var layout = this.getVisibleLayout();
          controls.forEach(function (control, index) {
            var _this2$comboButtons$f;
            var node = (_this2$comboButtons$f = _this2.comboButtons.find(function (item) {
              return item.name === control.name;
            })) != null ? _this2$comboButtons$f : _this2.ensureComboButton(control, index);
            _this2.prepareComboButton(node, layout.scale, index);
            node.setPosition(new Vec3(centerLayoutX(layout.startX + index * layout.stepX, layout), centerLayoutY(layout.comboY, layout), 0));
            var button = node.getComponent(Button);
            button.interactable = control.interactable;
            var label = node.getComponentInChildren(Label);
            if (label) {
              label.string = control.badgeText ? COMBO_LABELS[control.combo] + "\n" + control.badgeText + " \u4E2A\u7EC4\u5408" : COMBO_LABELS[control.combo];
            }
            _this2.drawButton(node, control.interactable, layout.scale);
            _this2.applyComboSprite(node, control, layout.scale);
            _this2.bindComboClick(node, control);
          });
        };
        _proto.ensureComboButton = function ensureComboButton(control, index) {
          var _node$getComponent, _node$getComponent2, _node$getComponent3;
          var existing = this.node.getChildByName(control.name);
          var node = existing != null ? existing : new Node(control.name);
          node.layer = this.node.layer;
          if (!existing) {
            this.node.addChild(node);
          }
          var uiTransform = (_node$getComponent = node.getComponent(UITransform)) != null ? _node$getComponent : node.addComponent(UITransform);
          uiTransform.setContentSize(COMBO_WIDTH, COMBO_HEIGHT);
          (_node$getComponent2 = node.getComponent(Graphics)) != null ? _node$getComponent2 : node.addComponent(Graphics);
          (_node$getComponent3 = node.getComponent(Button)) != null ? _node$getComponent3 : node.addComponent(Button);
          var label = node.getComponentInChildren(Label);
          if (!label) {
            var labelNode = new Node("Label");
            labelNode.layer = this.node.layer;
            node.addChild(labelNode);
            labelNode.addComponent(UITransform).setContentSize(COMBO_WIDTH, COMBO_HEIGHT);
            label = labelNode.addComponent(Label);
            label.fontSize = 16;
            label.lineHeight = 20;
            label.horizontalAlign = Label.HorizontalAlign.CENTER;
            label.verticalAlign = Label.VerticalAlign.CENTER;
          }
          label.color = new Color(255, 249, 236, 255);
          this.comboButtons[index] = node;
          return node;
        };
        _proto.prepareComboButton = function prepareComboButton(node, scale, index) {
          var _node$getComponent4, _node$getComponent5, _node$getComponent6, _label$node$getCompon;
          node.layer = this.node.layer;
          var uiTransform = (_node$getComponent4 = node.getComponent(UITransform)) != null ? _node$getComponent4 : node.addComponent(UITransform);
          uiTransform.setContentSize(scaleLayoutValue(COMBO_WIDTH, scale), scaleLayoutValue(COMBO_HEIGHT, scale));
          (_node$getComponent5 = node.getComponent(Graphics)) != null ? _node$getComponent5 : node.addComponent(Graphics);
          (_node$getComponent6 = node.getComponent(Button)) != null ? _node$getComponent6 : node.addComponent(Button);
          var label = node.getComponentInChildren(Label);
          if (!label) {
            var labelNode = new Node("Label");
            labelNode.layer = this.node.layer;
            node.addChild(labelNode);
            labelNode.addComponent(UITransform).setContentSize(COMBO_WIDTH, COMBO_HEIGHT);
            label = labelNode.addComponent(Label);
          }
          label.node.setPosition(new Vec3(0, 0, 0));
          var labelTransform = (_label$node$getCompon = label.node.getComponent(UITransform)) != null ? _label$node$getCompon : label.node.addComponent(UITransform);
          labelTransform.setContentSize(scaleLayoutValue(COMBO_WIDTH, scale), scaleLayoutValue(COMBO_HEIGHT, scale));
          label.fontSize = scaleLayoutValue(15, scale);
          label.lineHeight = scaleLayoutValue(18, scale);
          label.horizontalAlign = Label.HorizontalAlign.CENTER;
          label.verticalAlign = Label.VerticalAlign.CENTER;
          label.color = new Color(255, 249, 236, 255);
          this.comboButtons[index] = node;
        };
        _proto.drawButton = function drawButton(node, interactable, scale) {
          var _node$getComponent7;
          var width = scaleLayoutValue(COMBO_WIDTH, scale);
          var height = scaleLayoutValue(COMBO_HEIGHT, scale);
          var graphics = (_node$getComponent7 = node.getComponent(Graphics)) != null ? _node$getComponent7 : node.addComponent(Graphics);
          graphics.clear();
          graphics.fillColor = interactable ? new Color(7, 78, 58, 255) : new Color(76, 73, 67, 255);
          graphics.strokeColor = interactable ? new Color(244, 197, 96, 255) : new Color(130, 118, 104, 255);
          graphics.lineWidth = scaleLayoutValue(3, scale);
          graphics.roundRect(-width / 2, -height / 2, width, height, scaleLayoutValue(6, scale));
          graphics.fill();
          graphics.stroke();
        };
        _proto.applyComboSprite = function applyComboSprite(node, control, scale) {
          var _artNode$getComponent,
            _this3 = this;
          var artNode = this.ensureComboArtNode(node, scale);
          var sprite = (_artNode$getComponent = artNode.getComponent(Sprite)) != null ? _artNode$getComponent : artNode.addComponent(Sprite);
          var spritePaths = COMBO_BUTTON_SPRITES[control.combo];
          var spritePath = control.interactable ? spritePaths.active : spritePaths.disabled;
          var label = node.getComponentInChildren(Label);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.spriteFrame = null;
          artNode.active = false;
          if (label) {
            label.node.active = true;
          }
          this.pendingSpritePaths.set(node, spritePath);
          resources.load(spritePath, SpriteFrame, function (error, spriteFrame) {
            if (_this3.pendingSpritePaths.get(node) !== spritePath || error || !spriteFrame) {
              return;
            }
            if (!safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
              return;
            }
            sprite.color = control.interactable ? Color.WHITE : new Color(112, 112, 112, 190);
            _this3.clearProgrammaticButton(node);
            artNode.active = true;
            if (label) {
              label.node.active = false;
            }
          });
        };
        _proto.clearProgrammaticButton = function clearProgrammaticButton(node) {
          var _node$getComponent8;
          (_node$getComponent8 = node.getComponent(Graphics)) == null || _node$getComponent8.clear();
        };
        _proto.ensureComboArtNode = function ensureComboArtNode(parent, scale) {
          var _artNode$getComponent2;
          var artNode = parent.getChildByName("ComboArt");
          if (!artNode) {
            artNode = new Node("ComboArt");
            artNode.layer = parent.layer;
            parent.addChild(artNode);
          }
          var uiTransform = (_artNode$getComponent2 = artNode.getComponent(UITransform)) != null ? _artNode$getComponent2 : artNode.addComponent(UITransform);
          uiTransform.setContentSize(scaleLayoutValue(COMBO_WIDTH, scale), scaleLayoutValue(COMBO_HEIGHT, scale));
          artNode.setSiblingIndex(parent.children.length - 1);
          return artNode;
        };
        _proto.bindComboClick = function bindComboClick(node, control) {
          var _this4 = this;
          var existing = this.comboTouchHandlers.get(node);
          if (existing) {
            node.off(Button.EventType.CLICK, existing, this);
          }
          var handler = function handler() {
            if (!control.interactable) {
              return;
            }
            _this4.comboClickHandler == null || _this4.comboClickHandler(control.combo);
          };
          node.on(Button.EventType.CLICK, handler, this);
          this.comboTouchHandlers.set(node, handler);
        };
        _proto.getVisibleLayout = function getVisibleLayout() {
          var visibleSize = getVisibleLayoutSize();
          var zones = resolveHulebuPortraitZones(visibleSize);
          var stepX = scaleLayoutValue(COMBO_WIDTH + COMBO_GAP, visibleSize.scale);
          var totalWidth = COMBO_WIDTH * 5 + COMBO_GAP * 4;
          return {
            startX: Math.round(visibleSize.width / 2 - scaleLayoutValue(totalWidth, visibleSize.scale) / 2 + scaleLayoutValue(COMBO_WIDTH / 2, visibleSize.scale)),
            stepX: stepX,
            comboY: zones.comboY,
            scale: visibleSize.scale,
            width: visibleSize.width,
            height: visibleSize.height
          };
        };
        return ComboBarBinder;
      }(Component), _descriptor = _applyDecoratedDescriptor(_class2.prototype, "comboButtons", [_dec2], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return [];
        }
      }), _class2)) || _class));
      function getVisibleLayoutSize() {
        var visibleSize = resolveHulebuRuntimeLayout();
        return {
          width: visibleSize.width,
          height: visibleSize.height,
          cssHeight: visibleSize.cssHeight,
          scale: visibleSize.scale
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/ContentRepository.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './HulebuLevelConfig.ts'], function (exports) {
  var _createClass, _createForOfIteratorHelperLoose, cclegacy, HULEBU_REWARD_LABELS, HULEBU_LEVEL_CONFIGS, createHulebuRuntimeLevelForRun;
  return {
    setters: [function (module) {
      _createClass = module.createClass;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      HULEBU_REWARD_LABELS = module.HULEBU_REWARD_LABELS;
      HULEBU_LEVEL_CONFIGS = module.HULEBU_LEVEL_CONFIGS;
      createHulebuRuntimeLevelForRun = module.createHulebuRuntimeLevelForRun;
    }],
    execute: function () {
      cclegacy._RF.push({}, "5861aJdC4BJoadc2jFHTv+r", "ContentRepository", undefined);
      function cloneValue(value) {
        if (Array.isArray(value)) {
          return value.map(function (item) {
            return cloneValue(item);
          });
        }
        if (value !== null && typeof value === "object") {
          var clone = {};
          for (var _i = 0, _Object$entries = Object.entries(value); _i < _Object$entries.length; _i++) {
            var _Object$entries$_i = _Object$entries[_i],
              key = _Object$entries$_i[0],
              item = _Object$entries$_i[1];
            clone[key] = cloneValue(item);
          }
          return clone;
        }
        return value;
      }
      function deepFreeze(value) {
        if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
          for (var _i2 = 0, _Object$values = Object.values(value); _i2 < _Object$values.length; _i2++) {
            var child = _Object$values[_i2];
            deepFreeze(child);
          }
          Object.freeze(value);
        }
        return value;
      }
      function requireNonEmptyId(id, label) {
        if (id.trim().length === 0) {
          throw new Error(label + " must not be empty.");
        }
      }
      function requireUniqueIds(ids, label) {
        var uniqueIds = new Set();
        for (var _iterator = _createForOfIteratorHelperLoose(ids), _step; !(_step = _iterator()).done;) {
          var id = _step.value;
          requireNonEmptyId(id, label);
          if (uniqueIds.has(id)) {
            throw new Error("Duplicate " + label.toLowerCase() + ": " + id + ".");
          }
          uniqueIds.add(id);
        }
        return uniqueIds;
      }
      function validateInitialOrder(levelId, field, order, tileIds) {
        var referencedIds = new Set();
        for (var _iterator2 = _createForOfIteratorHelperLoose(order), _step2; !(_step2 = _iterator2()).done;) {
          var tileId = _step2.value;
          if (!tileIds.has(tileId)) {
            throw new Error("Level " + levelId + " " + field + " references missing tile " + tileId + ".");
          }
          if (referencedIds.has(tileId)) {
            throw new Error("Level " + levelId + " " + field + " contains duplicate tile " + tileId + ".");
          }
          referencedIds.add(tileId);
        }
        return referencedIds;
      }
      function validateContent(manifest, levels, rewardIds, supportedSaveSchemaVersion, supportedContentVersions) {
        if (manifest.contentVersion.trim().length === 0) {
          throw new Error("contentVersion must not be empty.");
        }
        if (!supportedContentVersions.includes(manifest.contentVersion)) {
          throw new Error("Unsupported contentVersion: " + manifest.contentVersion + ".");
        }
        if (!Number.isInteger(manifest.saveSchemaVersion) || manifest.saveSchemaVersion < 1) {
          throw new Error("Invalid saveSchemaVersion: " + manifest.saveSchemaVersion + ".");
        }
        if (manifest.saveSchemaVersion > supportedSaveSchemaVersion) {
          throw new Error("saveSchemaVersion " + manifest.saveSchemaVersion + " is higher than supported version " + supportedSaveSchemaVersion + ".");
        }
        var loadedRewardIds = requireUniqueIds(rewardIds, "Reward id");
        var manifestRewardIds = requireUniqueIds(manifest.rewardIds, "Manifest reward id");
        for (var _iterator3 = _createForOfIteratorHelperLoose(manifestRewardIds), _step3; !(_step3 = _iterator3()).done;) {
          var rewardId = _step3.value;
          if (!loadedRewardIds.has(rewardId)) {
            throw new Error("Manifest reward id " + rewardId + " is not loaded.");
          }
        }
        for (var _iterator4 = _createForOfIteratorHelperLoose(loadedRewardIds), _step4; !(_step4 = _iterator4()).done;) {
          var _rewardId = _step4.value;
          if (!manifestRewardIds.has(_rewardId)) {
            throw new Error("Loaded reward id " + _rewardId + " is absent from the manifest.");
          }
        }
        var levelIndexes = new Map();
        var levelOrders = new Set();
        for (var _iterator5 = _createForOfIteratorHelperLoose(levels.entries()), _step5; !(_step5 = _iterator5()).done;) {
          var _step5$value = _step5.value,
            _index = _step5$value[0],
            level = _step5$value[1];
          requireNonEmptyId(level.id, "Level id");
          if (levelIndexes.has(level.id)) {
            throw new Error("Duplicate level id: " + level.id + ".");
          }
          if (!Number.isInteger(level.order) || level.order < 1) {
            throw new Error("Level " + level.id + " order must be a positive integer.");
          }
          if (levelOrders.has(level.order)) {
            throw new Error("Duplicate level order: " + level.order + ".");
          }
          levelIndexes.set(level.id, _index);
          levelOrders.add(level.order);
          var tileIds = new Set();
          for (var _iterator9 = _createForOfIteratorHelperLoose(level.tiles), _step9; !(_step9 = _iterator9()).done;) {
            var tile = _step9.value;
            requireNonEmptyId(tile.id, "Level " + level.id + " tile id");
            if (tileIds.has(tile.id)) {
              throw new Error("Level " + level.id + " has duplicate tile id: " + tile.id + ".");
            }
            tileIds.add(tile.id);
          }
          for (var _iterator10 = _createForOfIteratorHelperLoose(level.tiles), _step10; !(_step10 = _iterator10()).done;) {
            var _tile = _step10.value;
            for (var _iterator13 = _createForOfIteratorHelperLoose(_tile.blockedBy), _step13; !(_step13 = _iterator13()).done;) {
              var blockerId = _step13.value;
              if (blockerId === _tile.id) {
                throw new Error("Level " + level.id + " tile " + _tile.id + " blockedBy references itself.");
              }
              if (!tileIds.has(blockerId)) {
                throw new Error("Level " + level.id + " tile " + _tile.id + " blockedBy references missing tile " + blockerId + ".");
              }
            }
          }
          var slotIds = validateInitialOrder(level.id, "initialSlotOrder", level.initialSlotOrder, tileIds);
          var reserveIds = validateInitialOrder(level.id, "initialReserveOrder", level.initialReserveOrder, tileIds);
          for (var _iterator11 = _createForOfIteratorHelperLoose(slotIds), _step11; !(_step11 = _iterator11()).done;) {
            var tileId = _step11.value;
            if (reserveIds.has(tileId)) {
              throw new Error("Level " + level.id + " initial tile " + tileId + " appears in both slot and reserve.");
            }
          }
          for (var _iterator12 = _createForOfIteratorHelperLoose(level.rewardPool), _step12; !(_step12 = _iterator12()).done;) {
            var _rewardId2 = _step12.value;
            if (!manifestRewardIds.has(_rewardId2)) {
              throw new Error("Level " + level.id + " rewardPool references unknown reward id " + _rewardId2 + ".");
            }
          }
        }
        var manifestLevelIds = requireUniqueIds(manifest.levelIds, "Manifest level id");
        for (var _iterator6 = _createForOfIteratorHelperLoose(manifestLevelIds), _step6; !(_step6 = _iterator6()).done;) {
          var levelId = _step6.value;
          if (!levelIndexes.has(levelId)) {
            throw new Error("Manifest references missing level " + levelId + ".");
          }
        }
        for (var _iterator7 = _createForOfIteratorHelperLoose(levelIndexes.keys()), _step7; !(_step7 = _iterator7()).done;) {
          var _levelId = _step7.value;
          if (!manifestLevelIds.has(_levelId)) {
            throw new Error("Loaded level " + _levelId + " is absent from the manifest.");
          }
        }
        for (var _iterator8 = _createForOfIteratorHelperLoose(levels.entries()), _step8; !(_step8 = _iterator8()).done;) {
          var _step8$value = _step8.value,
            _index2 = _step8$value[0],
            _level = _step8$value[1];
          if (manifest.levelIds[_index2] !== _level.id) {
            throw new Error("Manifest level id " + manifest.levelIds[_index2] + " at index " + _index2 + " does not match loaded level " + _level.id + ".");
          }
        }
        return levelIndexes;
      }
      var LEGACY_REWARD_IDS = Object.freeze(Object.keys(HULEBU_REWARD_LABELS));
      var HULEBU_LEGACY_CONTENT_SOURCE = exports('HULEBU_LEGACY_CONTENT_SOURCE', {
        manifest: {
          contentVersion: "cocos-hardcoded-v1",
          saveSchemaVersion: 1,
          levelIds: HULEBU_LEVEL_CONFIGS.map(function (level) {
            return level.id;
          }),
          rewardIds: LEGACY_REWARD_IDS
        },
        levels: HULEBU_LEVEL_CONFIGS,
        rewardIds: LEGACY_REWARD_IDS,
        resolveRuntimeLevel: function resolveRuntimeLevel(index, profile, displayOrder) {
          return createHulebuRuntimeLevelForRun(index, profile, displayOrder);
        }
      });
      var ContentRepository = exports('ContentRepository', /*#__PURE__*/function () {
        function ContentRepository(source, supportedSaveSchemaVersion, supportedContentVersions) {
          this.manifestSnapshot = void 0;
          this.levelSnapshots = void 0;
          this.levelIndexes = void 0;
          this.resolveRuntimeLevel = void 0;
          var manifest = cloneValue(source.manifest);
          var levels = cloneValue(source.levels);
          var rewardIds = cloneValue(source.rewardIds);
          this.levelIndexes = validateContent(manifest, levels, rewardIds, supportedSaveSchemaVersion, supportedContentVersions);
          this.manifestSnapshot = deepFreeze(manifest);
          this.levelSnapshots = deepFreeze(levels);
          this.resolveRuntimeLevel = source.resolveRuntimeLevel.bind(source);
        }
        var _proto = ContentRepository.prototype;
        _proto.getLevelCount = function getLevelCount() {
          return this.levelIndexes.size;
        };
        _proto.getLevelByIndex = function getLevelByIndex(index) {
          this.requireLevelIndex(index);
          return cloneValue(this.levelSnapshots[index]);
        };
        _proto.createRuntimeLevel = function createRuntimeLevel(index, profile, displayOrder) {
          this.requireLevelIndex(index);
          return cloneValue(this.resolveRuntimeLevel(index, profile, displayOrder));
        };
        _proto.requireLevelIndex = function requireLevelIndex(index) {
          if (!Number.isInteger(index) || index < 0 || index >= this.levelSnapshots.length) {
            throw new RangeError("Level index " + index + " is out of range 0.." + Math.max(0, this.levelSnapshots.length - 1) + ".");
          }
        };
        _createClass(ContentRepository, [{
          key: "manifest",
          get: function get() {
            return cloneValue(this.manifestSnapshot);
          }
        }]);
        return ContentRepository;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/GameContracts.ts", ['cc'], function () {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "f3a0dfJbiRKG7jVkcLvcwRm", "GameContracts", undefined);
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/GameCoordinator.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './RunStateMachine.ts'], function (exports) {
  var _extends, cclegacy, RunStateMachine, isRunPhase, isPauseReturnPhase;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      RunStateMachine = module.RunStateMachine;
      isRunPhase = module.isRunPhase;
      isPauseReturnPhase = module.isPauseReturnPhase;
    }],
    execute: function () {
      cclegacy._RF.push({}, "9f3c21xWoZOC5EnbY9LOiDO", "GameCoordinator", undefined);
      var GAME_COMBOS = new Set(["chi", "peng", "gang", "bugang", "hu"]);
      var PLAYING_PHASES = new Set(["playing.tileEntering", "playing.idle", "playing.resolving", "playing.comboChoosing", "playing.discardChoosing", "playing.dangerCheck", "paused"]);
      var GameCoordinator = exports('GameCoordinator', /*#__PURE__*/function () {
        function GameCoordinator(run, session) {
          if (run === void 0) {
            run = new RunStateMachine("playing.idle");
          }
          if (session === void 0) {
            session = null;
          }
          this.context = {
            targetLevelOrder: null,
            rewardCandidateIds: [],
            eventOptionIds: [],
            pendingCombo: null
          };
          this.run = run;
          this.session = session;
        }
        GameCoordinator.restore = function restore(snapshot, session) {
          if (session === void 0) {
            session = null;
          }
          validateRestorableState(snapshot, session);
          var run = RunStateMachine.restore(snapshot.phase, snapshot.context.pauseReturnPhase);
          var coordinator = new GameCoordinator(run, session);
          coordinator.updateContext({
            targetLevelOrder: snapshot.context.targetLevelOrder,
            rewardCandidateIds: snapshot.context.rewardCandidateIds,
            eventOptionIds: snapshot.context.eventOptionIds,
            pendingCombo: snapshot.context.pendingCombo
          });
          return coordinator;
        };
        var _proto = GameCoordinator.prototype;
        _proto.attachSession = function attachSession(session) {
          var snapshot = this.createSnapshot(session, this.context);
          validateRestorableState(snapshot, session);
          this.session = session;
        };
        _proto.detachSession = function detachSession() {
          var snapshot = this.createSnapshot(null, this.context);
          validateRestorableState(snapshot, null);
          this.session = null;
        };
        _proto.updateContext = function updateContext(update) {
          var nextContext = {
            targetLevelOrder: this.context.targetLevelOrder,
            rewardCandidateIds: [].concat(this.context.rewardCandidateIds),
            eventOptionIds: [].concat(this.context.eventOptionIds),
            pendingCombo: clonePendingCombo(this.context.pendingCombo)
          };
          if (update.targetLevelOrder !== undefined) {
            validateTargetLevelOrder(update.targetLevelOrder);
            nextContext.targetLevelOrder = update.targetLevelOrder;
          }
          if (update.rewardCandidateIds !== undefined) {
            nextContext.rewardCandidateIds = validateIds(update.rewardCandidateIds, "reward candidate");
          }
          if (update.eventOptionIds !== undefined) {
            nextContext.eventOptionIds = validateIds(update.eventOptionIds, "event option");
          }
          if (update.pendingCombo !== undefined) {
            nextContext.pendingCombo = validatePendingCombo(update.pendingCombo);
          }
          var snapshot = this.createSnapshot(this.session, nextContext);
          validateRestorableState(snapshot, this.session);
          this.context.targetLevelOrder = nextContext.targetLevelOrder;
          this.context.rewardCandidateIds = nextContext.rewardCandidateIds;
          this.context.eventOptionIds = nextContext.eventOptionIds;
          this.context.pendingCombo = nextContext.pendingCombo;
        };
        _proto.snapshot = function snapshot() {
          var snapshot = this.createSnapshot(this.session, this.context);
          validateRestorableState(snapshot, this.session);
          return snapshot;
        };
        _proto.createSnapshot = function createSnapshot(session, context) {
          var _session$snapshot;
          return {
            schemaVersion: 1,
            phase: this.run.phase,
            sessionSnapshot: (_session$snapshot = session == null ? void 0 : session.snapshot()) != null ? _session$snapshot : null,
            context: this.snapshotContext(context)
          };
        };
        _proto.dispatch = function dispatch(command) {
          var _this$context$pending;
          if (command.type === "flow.pause") {
            return this.pause(command);
          }
          if (command.type === "flow.resume") {
            return this.resume(command);
          }
          if (command.type === "reward.choose") {
            return this.run.phase === "rewardChoice" ? this.reject(command, "Reward effects are not available in M1.") : this.reject(command, "Command is not allowed during " + this.run.phase + ".");
          }
          if (command.type === "event.choose") {
            return this.run.phase === "eventChoice" ? this.reject(command, "Event effects are not available in M1.") : this.reject(command, "Command is not allowed during " + this.run.phase + ".");
          }
          if (!this.isSessionCommandAllowed(command)) {
            return this.reject(command, "Command is not allowed during " + this.run.phase + ".");
          }
          if (!this.session) {
            return this.reject(command, "No game session is attached.");
          }
          if (command.type === "combo.choose" && !((_this$context$pending = this.context.pendingCombo) != null && _this$context$pending.candidates.some(function (candidate) {
            return candidate.key === command.candidateId;
          }))) {
            return this.reject(command, "Combo candidate is not part of the pending choice.");
          }
          return this.dispatchToSession(command, this.session);
        };
        _proto.pause = function pause(command) {
          if (!this.session) {
            return this.reject(command, "No game session is attached.");
          }
          if (!this.run.pause()) {
            return this.reject(command, "Run cannot pause during " + this.run.phase + ".");
          }
          return this.flowResult({
            type: "flow.paused"
          });
        };
        _proto.resume = function resume(command) {
          if (this.run.phase !== "paused" || this.run.pauseReturnPhase === null) {
            return this.reject(command, "Paused run has no return phase.");
          }
          if (!this.session) {
            return this.reject(command, "No game session is attached.");
          }
          if (!this.run.resume()) {
            return this.reject(command, "Paused run cannot resume.");
          }
          return this.flowResult({
            type: "flow.resumed"
          });
        };
        _proto.dispatchToSession = function dispatchToSession(command, session) {
          var before = this.snapshot();
          if (command.type === "tool.use" && command.tool === "discard") {
            var _result = session.dispatch(command);
            if (_result.accepted && _result.events.some(function (event) {
              return event.type === "discard.choice.required";
            })) {
              this.requireTransition("playing.discardChoosing");
            }
            return this.fromSessionResult(_result, before);
          }
          var originPhase = this.run.phase;
          this.requireTransition("playing.resolving");
          var result = session.dispatch(command);
          var comboChoice = result.events.find(function (event) {
            return event.type === "combo.choice.required";
          });
          if (comboChoice) {
            this.requireTransition("playing.comboChoosing");
            this.context.pendingCombo = clonePendingCombo(comboChoice);
          } else if (!result.accepted) {
            if (originPhase === "playing.comboChoosing") {
              this.requireTransition("playing.comboChoosing");
            } else {
              this.requireTransition("playing.idle");
              if (originPhase === "playing.discardChoosing") {
                this.requireTransition("playing.discardChoosing");
              }
            }
          } else if (result.changed) {
            this.requireTransition("playing.dangerCheck");
            this.requireTransition(result.events.some(function (event) {
              return event.type === "level.cleared";
            }) ? "encounterCleared" : result.events.some(function (event) {
              return event.type === "level.failed";
            }) ? "failed" : "playing.idle");
          } else {
            this.requireTransition("playing.idle");
          }
          if (this.run.phase !== "playing.comboChoosing") {
            this.context.pendingCombo = null;
          }
          return this.fromSessionResult(result, before);
        };
        _proto.isSessionCommandAllowed = function isSessionCommandAllowed(command) {
          switch (command.type) {
            case "tile.select":
            case "combo.execute":
            case "tool.use":
              return this.run.phase === "playing.idle";
            case "combo.choose":
              return this.run.phase === "playing.comboChoosing";
            case "slot.discard":
              return this.run.phase === "playing.discardChoosing";
            case "reward.choose":
            case "event.choose":
            case "flow.pause":
            case "flow.resume":
              return false;
          }
        };
        _proto.requireTransition = function requireTransition(phase) {
          if (!this.run.transition(phase)) {
            throw new Error("Invalid coordinator transition: " + this.run.phase + " -> " + phase + ".");
          }
        };
        _proto.flowResult = function flowResult(event) {
          var _this$session$snapsho, _this$session;
          return this.decorate({
            accepted: true,
            changed: true,
            snapshot: (_this$session$snapsho = (_this$session = this.session) == null ? void 0 : _this$session.snapshot()) != null ? _this$session$snapsho : null,
            events: [event]
          });
        };
        _proto.reject = function reject(command, reason) {
          var _this$session$snapsho2, _this$session2;
          return this.decorate({
            accepted: false,
            changed: false,
            snapshot: (_this$session$snapsho2 = (_this$session2 = this.session) == null ? void 0 : _this$session2.snapshot()) != null ? _this$session$snapsho2 : null,
            events: [{
              type: "command.rejected",
              commandType: command.type,
              reason: reason
            }]
          });
        };
        _proto.fromSessionResult = function fromSessionResult(result, before) {
          var after = this.snapshot();
          return this.decorate(_extends({}, result, {
            changed: result.changed || !valuesEqual(before, after)
          }), after);
        };
        _proto.decorate = function decorate(result, runSnapshot) {
          if (runSnapshot === void 0) {
            runSnapshot = this.snapshot();
          }
          return _extends({}, result, {
            phase: this.run.phase,
            stable: this.run.isStable(),
            persistable: this.run.isPersistable(),
            runSnapshot: runSnapshot
          });
        };
        _proto.snapshotContext = function snapshotContext(context) {
          if (context === void 0) {
            context = this.context;
          }
          return {
            targetLevelOrder: context.targetLevelOrder,
            rewardCandidateIds: [].concat(context.rewardCandidateIds),
            eventOptionIds: [].concat(context.eventOptionIds),
            pendingCombo: clonePendingCombo(context.pendingCombo),
            pauseReturnPhase: this.run.pauseReturnPhase
          };
        };
        return GameCoordinator;
      }());
      function validateRunSnapshot(snapshot) {
        if (snapshot.schemaVersion !== 1) {
          throw new Error("Unsupported run snapshot schema.");
        }
        if (!isRunPhase(snapshot.phase)) {
          throw new Error("Run snapshot has an unknown phase.");
        }
        validateTargetLevelOrder(snapshot.context.targetLevelOrder);
        validateIds(snapshot.context.rewardCandidateIds, "reward candidate");
        validateIds(snapshot.context.eventOptionIds, "event option");
        validatePendingCombo(snapshot.context.pendingCombo);
        if (snapshot.context.pauseReturnPhase !== null && !isPauseReturnPhase(snapshot.context.pauseReturnPhase)) {
          throw new Error("Run snapshot has an invalid pause return phase.");
        }
        if (snapshot.sessionSnapshot !== null) {
          validateGameSnapshot(snapshot.sessionSnapshot);
        }
        validateSnapshotSemantics(snapshot);
      }
      function validateRestorableState(snapshot, session) {
        validateRunSnapshot(snapshot);
        var requiresSession = PLAYING_PHASES.has(snapshot.phase);
        if (requiresSession && (!session || !snapshot.sessionSnapshot)) {
          throw new Error("Playing run snapshot requires an attached session snapshot.");
        }
        if (session === null !== (snapshot.sessionSnapshot === null)) {
          throw new Error("Run snapshot and attached session do not match.");
        }
        if (session && snapshot.sessionSnapshot && !gameSnapshotsEqual(session.snapshot(), snapshot.sessionSnapshot)) {
          throw new Error("Attached session does not match the run snapshot.");
        }
        validateSessionCapabilities(snapshot, session);
      }
      function validateTargetLevelOrder(value) {
        if (value !== null && (!Number.isInteger(value) || value < 1)) {
          throw new Error("Target level order must be a positive integer or null.");
        }
      }
      function validateIds(ids, label) {
        if (!Array.isArray(ids) || ids.some(function (id) {
          return typeof id !== "string" || id.trim().length === 0;
        }) || new Set(ids).size !== ids.length) {
          throw new Error("Run snapshot has invalid " + label + " ids.");
        }
        return [].concat(ids);
      }
      function validatePendingCombo(pendingCombo) {
        if (pendingCombo === null) {
          return null;
        }
        if (!pendingCombo || typeof pendingCombo !== "object" || !GAME_COMBOS.has(pendingCombo.combo) || !Array.isArray(pendingCombo.candidates) || pendingCombo.candidates.length < 2) {
          throw new Error("Run snapshot has invalid pending combo context.");
        }
        var keys = new Set();
        var candidates = pendingCombo.candidates.map(function (candidate) {
          if (!candidate || typeof candidate !== "object" || candidate.type !== pendingCombo.combo || typeof candidate.key !== "string" || candidate.key.trim().length === 0 || keys.has(candidate.key) || !isNonEmptyStringArray(candidate.tileIds) || !isNonEmptyStringArray(candidate.labels) || !isNonEmptyStringArray(candidate.prefabKeys) || candidate.labels.length !== candidate.tileIds.length || candidate.prefabKeys.length !== candidate.tileIds.length) {
            throw new Error("Run snapshot has invalid pending combo candidates.");
          }
          keys.add(candidate.key);
          return {
            type: candidate.type,
            key: candidate.key,
            tileIds: [].concat(candidate.tileIds),
            labels: [].concat(candidate.labels),
            prefabKeys: [].concat(candidate.prefabKeys)
          };
        });
        return {
          combo: pendingCombo.combo,
          candidates: candidates
        };
      }
      function clonePendingCombo(pendingCombo) {
        if (pendingCombo === null) {
          return null;
        }
        return {
          combo: pendingCombo.combo,
          candidates: pendingCombo.candidates.map(function (candidate) {
            return {
              type: candidate.type,
              key: candidate.key,
              tileIds: [].concat(candidate.tileIds),
              labels: [].concat(candidate.labels),
              prefabKeys: [].concat(candidate.prefabKeys)
            };
          })
        };
      }
      function isNonEmptyStringArray(value) {
        return Array.isArray(value) && value.length > 0 && value.every(function (entry) {
          return typeof entry === "string" && entry.trim().length > 0;
        });
      }
      function validateSnapshotSemantics(snapshot) {
        var phase = snapshot.phase,
          sessionSnapshot = snapshot.sessionSnapshot,
          context = snapshot.context;
        if (PLAYING_PHASES.has(phase)) {
          if (!sessionSnapshot) {
            throw new Error("Playing run snapshot requires an attached session snapshot.");
          }
          if (sessionSnapshot.status === "cleared") {
            throw new Error("Active playing phase cannot restore a cleared session.");
          }
        }
        if (phase === "encounterCleared" && sessionSnapshot !== null && sessionSnapshot.status !== "cleared") {
          throw new Error("encounterCleared requires a cleared session.");
        }
        if ((phase === "rewardChoice" || phase === "eventChoice") && sessionSnapshot !== null) {
          throw new Error(phase + " must restore without an attached session.");
        }
        var needsPendingCombo = phase === "playing.comboChoosing" || phase === "paused" && context.pauseReturnPhase === "playing.comboChoosing";
        if (needsPendingCombo && context.pendingCombo === null) {
          throw new Error(phase + " requires pending combo context.");
        }
        if (!needsPendingCombo && context.pendingCombo !== null) {
          throw new Error("Pending combo context is not allowed during " + phase + ".");
        }
        if (phase === "rewardChoice") {
          if (context.targetLevelOrder === null) {
            throw new Error("Reward choice requires a target level.");
          }
          if (context.rewardCandidateIds.length === 0) {
            throw new Error("Reward choice requires at least one reward candidate.");
          }
          if (context.eventOptionIds.length > 0) {
            throw new Error("Event option ids are not allowed during rewardChoice.");
          }
        } else if (context.rewardCandidateIds.length > 0) {
          throw new Error("Reward candidate ids are not allowed during " + phase + ".");
        }
        if (phase === "eventChoice") {
          if (context.targetLevelOrder === null) {
            throw new Error("Event choice requires a target level.");
          }
          if (context.eventOptionIds.length === 0) {
            throw new Error("Event choice requires at least one event option.");
          }
          if (context.rewardCandidateIds.length > 0) {
            throw new Error("Reward candidate ids are not allowed during eventChoice.");
          }
        } else if (context.eventOptionIds.length > 0) {
          throw new Error("Event option ids are not allowed during " + phase + ".");
        }
      }
      function validateGameSnapshot(snapshot) {
        if (snapshot.schemaVersion !== 1 || !Number.isInteger(snapshot.revision) || snapshot.revision < 0 || !Number.isInteger(snapshot.levelOrder) || snapshot.levelOrder < 1 || snapshot.status !== "playing" && snapshot.status !== "cleared" || !snapshot.runtime) {
          throw new Error("Run snapshot contains an invalid game snapshot.");
        }
      }
      function gameSnapshotsEqual(left, right) {
        return valuesEqual(left, right);
      }
      function validateSessionCapabilities(snapshot, session) {
        if (session && snapshot.context.pendingCombo && !valuesEqual(session.getComboCandidateOptions(snapshot.context.pendingCombo.combo), snapshot.context.pendingCombo.candidates)) {
          throw new Error("Pending combo context does not match the attached session.");
        }
        var needsDiscard = snapshot.phase === "playing.discardChoosing" || snapshot.phase === "paused" && snapshot.context.pauseReturnPhase === "playing.discardChoosing";
        if (needsDiscard && session && !session.canUseDiscardTool()) {
          throw new Error("Discard choice requires discard to be available in the attached session.");
        }
      }
      function valuesEqual(left, right) {
        if (Object.is(left, right)) {
          return true;
        }
        if (Array.isArray(left) || Array.isArray(right)) {
          return Array.isArray(left) && Array.isArray(right) && left.length === right.length && left.every(function (value, index) {
            return valuesEqual(value, right[index]);
          });
        }
        if (!left || !right || typeof left !== "object" || typeof right !== "object") {
          return false;
        }
        var leftRecord = left;
        var rightRecord = right;
        var leftKeys = Object.keys(leftRecord);
        var rightKeys = Object.keys(rightRecord);
        return leftKeys.length === rightKeys.length && leftKeys.every(function (key) {
          return Object.prototype.hasOwnProperty.call(rightRecord, key) && valuesEqual(leftRecord[key], rightRecord[key]);
        });
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/GameSceneController.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './BoardLayerBinder.ts', './ComboBarBinder.ts', './HudBinder.ts', './MeldRiverLayerBinder.ts', './SlotLayerBinder.ts', './HulebuTileSpriteCatalog.ts', './HulebuMetaFlowUiCatalog.ts', './HulebuSpriteSafety.ts', './HulebuFormalUiCatalog.ts', './HulebuV3UiCatalog.ts', './HulebuMascotGuide.ts', './HulebuAuthAdapter.ts', './HulebuPortraitLayout.ts', './GameCoordinator.ts', './ContentRepository.ts', './GameSession.ts', './RunStateMachine.ts', './SaveService.ts', './HulebuLevelConfig.ts', './HulebuRuntimeState.ts', './HulebuSampleSceneModel.ts'], function (exports) {
  var _applyDecoratedDescriptor, _inheritsLoose, _initializerDefineProperty, _assertThisInitialized, _extends, _createForOfIteratorHelperLoose, _asyncToGenerator, _regeneratorRuntime, cclegacy, _decorator, Color, Node, sys, Camera, UITransform, Vec3, Sprite, BlockInputEvents, Label, Button, resources, SpriteFrame, Graphics, Canvas, Layers, input, Input, Component, BoardLayerBinder, ComboBarBinder, HudBinder, MeldRiverLayerBinder, SlotLayerBinder, HulebuTileSpriteCatalog, HULEBU_META_FLOW_UI, safeApplySpriteFrame, HULEBU_FORMAL_UI_SPRITES, HULEBU_V3_UI_SPRITES, HulebuMascotGuide, HulebuPreviewAuthAdapter, resolveHulebuPortraitZones, GameCoordinator, ContentRepository, HULEBU_LEGACY_CONTENT_SOURCE, GameSession, RunStateMachine, SaveService, HULEBU_MAINLINE_RUN_PROFILE, HULEBU_RUN_ARCHETYPES, getHulebuAdvancedAbilityChoices, getHulebuLevelIndexForRunOrder, getHulebuRewardChoicesForRun, getHulebuSpecialEventChoices, createHulebuDailyRunProfile, createHulebuAdvancedRunProfile, getHulebuAdvancedRunPressureConfig, shouldCompleteHulebuRunAtOrder, HULEBU_EVENT_LEVEL_ORDERS, HULEBU_REWARD_LEVEL_ORDERS, getHulebuSpecialEventConfig, HULEBU_SPECIAL_EVENT_LABELS, getHulebuDailyMutatorProfile, HULEBU_REWARD_LABELS, HULEBU_SPECIAL_EVENT_RARITY_LABELS, HULEBU_SPECIAL_EVENT_DANGER_LABELS, createHulebuRunRewardState, createHulebuLevelModifierState, createHulebuMetaUpgradeState, createHulebuRunArchetypeState, assertValidHulebuRuntimeSnapshot, HulebuRuntimeState, normalizeHulebuRuntimeSnapshot, applyHulebuRewardToRunState, applyHulebuSpecialEventToLevelState, mergeHulebuLevelModifierStates, createHulebuSampleSceneModelForLayout, resolveHulebuRuntimeLayout, scaleLayoutValue, centerLayoutX, centerLayoutY;
  return {
    setters: [function (module) {
      _applyDecoratedDescriptor = module.applyDecoratedDescriptor;
      _inheritsLoose = module.inheritsLoose;
      _initializerDefineProperty = module.initializerDefineProperty;
      _assertThisInitialized = module.assertThisInitialized;
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _asyncToGenerator = module.asyncToGenerator;
      _regeneratorRuntime = module.regeneratorRuntime;
    }, function (module) {
      cclegacy = module.cclegacy;
      _decorator = module._decorator;
      Color = module.Color;
      Node = module.Node;
      sys = module.sys;
      Camera = module.Camera;
      UITransform = module.UITransform;
      Vec3 = module.Vec3;
      Sprite = module.Sprite;
      BlockInputEvents = module.BlockInputEvents;
      Label = module.Label;
      Button = module.Button;
      resources = module.resources;
      SpriteFrame = module.SpriteFrame;
      Graphics = module.Graphics;
      Canvas = module.Canvas;
      Layers = module.Layers;
      input = module.input;
      Input = module.Input;
      Component = module.Component;
    }, function (module) {
      BoardLayerBinder = module.BoardLayerBinder;
    }, function (module) {
      ComboBarBinder = module.ComboBarBinder;
    }, function (module) {
      HudBinder = module.HudBinder;
    }, function (module) {
      MeldRiverLayerBinder = module.MeldRiverLayerBinder;
    }, function (module) {
      SlotLayerBinder = module.SlotLayerBinder;
    }, function (module) {
      HulebuTileSpriteCatalog = module.HulebuTileSpriteCatalog;
    }, function (module) {
      HULEBU_META_FLOW_UI = module.HULEBU_META_FLOW_UI;
    }, function (module) {
      safeApplySpriteFrame = module.safeApplySpriteFrame;
    }, function (module) {
      HULEBU_FORMAL_UI_SPRITES = module.HULEBU_FORMAL_UI_SPRITES;
    }, function (module) {
      HULEBU_V3_UI_SPRITES = module.HULEBU_V3_UI_SPRITES;
    }, function (module) {
      HulebuMascotGuide = module.HulebuMascotGuide;
    }, function (module) {
      HulebuPreviewAuthAdapter = module.HulebuPreviewAuthAdapter;
    }, function (module) {
      resolveHulebuPortraitZones = module.resolveHulebuPortraitZones;
    }, function (module) {
      GameCoordinator = module.GameCoordinator;
    }, function (module) {
      ContentRepository = module.ContentRepository;
      HULEBU_LEGACY_CONTENT_SOURCE = module.HULEBU_LEGACY_CONTENT_SOURCE;
    }, function (module) {
      GameSession = module.GameSession;
    }, function (module) {
      RunStateMachine = module.RunStateMachine;
    }, function (module) {
      SaveService = module.SaveService;
    }, function (module) {
      HULEBU_MAINLINE_RUN_PROFILE = module.HULEBU_MAINLINE_RUN_PROFILE;
      HULEBU_RUN_ARCHETYPES = module.HULEBU_RUN_ARCHETYPES;
      getHulebuAdvancedAbilityChoices = module.getHulebuAdvancedAbilityChoices;
      getHulebuLevelIndexForRunOrder = module.getHulebuLevelIndexForRunOrder;
      getHulebuRewardChoicesForRun = module.getHulebuRewardChoicesForRun;
      getHulebuSpecialEventChoices = module.getHulebuSpecialEventChoices;
      createHulebuDailyRunProfile = module.createHulebuDailyRunProfile;
      createHulebuAdvancedRunProfile = module.createHulebuAdvancedRunProfile;
      getHulebuAdvancedRunPressureConfig = module.getHulebuAdvancedRunPressureConfig;
      shouldCompleteHulebuRunAtOrder = module.shouldCompleteHulebuRunAtOrder;
      HULEBU_EVENT_LEVEL_ORDERS = module.HULEBU_EVENT_LEVEL_ORDERS;
      HULEBU_REWARD_LEVEL_ORDERS = module.HULEBU_REWARD_LEVEL_ORDERS;
      getHulebuSpecialEventConfig = module.getHulebuSpecialEventConfig;
      HULEBU_SPECIAL_EVENT_LABELS = module.HULEBU_SPECIAL_EVENT_LABELS;
      getHulebuDailyMutatorProfile = module.getHulebuDailyMutatorProfile;
      HULEBU_REWARD_LABELS = module.HULEBU_REWARD_LABELS;
      HULEBU_SPECIAL_EVENT_RARITY_LABELS = module.HULEBU_SPECIAL_EVENT_RARITY_LABELS;
      HULEBU_SPECIAL_EVENT_DANGER_LABELS = module.HULEBU_SPECIAL_EVENT_DANGER_LABELS;
    }, function (module) {
      createHulebuRunRewardState = module.createHulebuRunRewardState;
      createHulebuLevelModifierState = module.createHulebuLevelModifierState;
      createHulebuMetaUpgradeState = module.createHulebuMetaUpgradeState;
      createHulebuRunArchetypeState = module.createHulebuRunArchetypeState;
      assertValidHulebuRuntimeSnapshot = module.assertValidHulebuRuntimeSnapshot;
      HulebuRuntimeState = module.HulebuRuntimeState;
      normalizeHulebuRuntimeSnapshot = module.normalizeHulebuRuntimeSnapshot;
      applyHulebuRewardToRunState = module.applyHulebuRewardToRunState;
      applyHulebuSpecialEventToLevelState = module.applyHulebuSpecialEventToLevelState;
      mergeHulebuLevelModifierStates = module.mergeHulebuLevelModifierStates;
    }, function (module) {
      createHulebuSampleSceneModelForLayout = module.createHulebuSampleSceneModelForLayout;
      resolveHulebuRuntimeLayout = module.resolveHulebuRuntimeLayout;
      scaleLayoutValue = module.scaleLayoutValue;
      centerLayoutX = module.centerLayoutX;
      centerLayoutY = module.centerLayoutY;
    }],
    execute: function () {
      var _dec, _dec2, _dec3, _dec4, _dec5, _dec6, _dec7, _class, _class2, _descriptor, _descriptor2, _descriptor3, _descriptor4, _descriptor5, _descriptor6, _descriptor7, _descriptor8;
      cclegacy._RF.push({}, "cd852CZRzlIfpY2xAiQiYiw", "GameSceneController", undefined);
      var ccclass = _decorator.ccclass,
        property = _decorator.property;
      var RUNTIME_CAMERA_NAME = "RuntimeCamera";
      var SHELL_ROOT_NAME = "VisualShellRoot";
      var TOOL_OVERLAY_ROOT_NAME = "ToolOverlayRoot";
      var CAMERA_Z = 1000;
      var TABLE_FELT_FILL = new Color(33, 88, 69, 255);
      var TABLE_FELT_SHADOW = new Color(16, 49, 41, 255);
      var TABLE_RIM_FILL = new Color(92, 57, 36, 255);
      var PLAQUE_FILL = new Color(248, 229, 191, 255);
      var PLAQUE_STROKE = new Color(176, 126, 67, 255);
      var PLAQUE_TEXT = new Color(70, 42, 24, 255);
      var JADE_FILL = new Color(42, 134, 103, 255);
      var WOOD_FILL = new Color(99, 59, 35, 255);
      var WOOD_STROKE = new Color(177, 116, 65, 255);
      var TOOL_FILL = new Color(49, 116, 87, 255);
      var OVERLAY_BACKDROP = new Color(10, 25, 22, 220);
      var REWARD_CHOICE_CARD_WIDTH = 106;
      var REWARD_CHOICE_CARD_HEIGHT = 120;
      var REWARD_CHOICE_CARD_GAP = 112;
      var TOOL_BUTTON_SPRITES = {
        ToolButton_Wash: HULEBU_FORMAL_UI_SPRITES.tools.shuffle,
        ToolButton_Undo: HULEBU_FORMAL_UI_SPRITES.tools.undo,
        ToolButton_Hint: HULEBU_FORMAL_UI_SPRITES.tools.hint
      };
      var TOP_PLAQUE_SPRITES = {
        LevelPlaque: HULEBU_FORMAL_UI_SPRITES.hud.levelBadge,
        ScorePlaque: HULEBU_FORMAL_UI_SPRITES.hud.scoreBadge,
        ProgressPlaque: HULEBU_FORMAL_UI_SPRITES.hud.tileCounter,
        CounterPlaque: HULEBU_FORMAL_UI_SPRITES.hud.counterToggle
      };
      var HULEBU_SCENE_BACKGROUND_SPRITE = HULEBU_FORMAL_UI_SPRITES.background;
      var OVERLAY_PANEL_BG_SPRITE = HULEBU_FORMAL_UI_SPRITES.modals.comboChoice;
      var CLEAR_OVERLAY_PANEL_BG_SPRITE = HULEBU_FORMAL_UI_SPRITES.modals.settlement;
      var REWARD_CARD_SPRITES = {
        reserve_plus_1: HULEBU_FORMAL_UI_SPRITES.cards.slot,
        advanced_south_stable_table: HULEBU_FORMAL_UI_SPRITES.cards.slot,
        advanced_west_tail_gate: HULEBU_FORMAL_UI_SPRITES.cards.slot,
        advanced_north_stable_life: HULEBU_FORMAL_UI_SPRITES.cards.slot,
        gang_score_plus_25: HULEBU_FORMAL_UI_SPRITES.cards.score,
        chi_score_plus_8: HULEBU_FORMAL_UI_SPRITES.cards.score,
        coin_plus_20: HULEBU_FORMAL_UI_SPRITES.cards.score,
        peng_score_plus_10: HULEBU_FORMAL_UI_SPRITES.cards.score,
        advanced_east_flow: HULEBU_FORMAL_UI_SPRITES.cards.score,
        advanced_east_probe: HULEBU_FORMAL_UI_SPRITES.cards.combo,
        first_protect_shield: HULEBU_FORMAL_UI_SPRITES.cards.combo,
        shield_plus_1: HULEBU_FORMAL_UI_SPRITES.cards.combo,
        undo_plus_1: HULEBU_FORMAL_UI_SPRITES.cards.combo,
        vision_plus_1: HULEBU_FORMAL_UI_SPRITES.cards.combo,
        shuffle_plus_1: HULEBU_FORMAL_UI_SPRITES.cards.combo,
        advanced_south_river_guard: HULEBU_FORMAL_UI_SPRITES.cards.combo,
        advanced_west_trial_audit: HULEBU_FORMAL_UI_SPRITES.cards.combo,
        advanced_north_kong_tide: HULEBU_FORMAL_UI_SPRITES.cards.combo
      };
      var HULEBU_META_UPGRADE_OPTIONS = [{
        axis: "reserveBonus",
        label: "备用槽",
        step: 1
      }, {
        axis: "shieldBonus",
        label: "护符",
        step: 1
      }, {
        axis: "toolBonus",
        label: "工具",
        step: 1
      }, {
        axis: "riverBonus",
        label: "牌河",
        step: 1
      }, {
        axis: "startingCoins",
        label: "铜钱",
        step: 10
      }, {
        axis: "visionBonus",
        label: "看山",
        step: 1
      }];
      var HULEBU_META_INITIAL_COINS = 200;
      var HULEBU_RUN_COMPLETE_META_COIN_REWARD = 120;
      var HULEBU_META_FLOW_SURFACE_FILL = new Color(255, 248, 232, 244);
      var HULEBU_META_FLOW_SURFACE_STROKE = new Color(214, 166, 76, 255);
      var HULEBU_META_FLOW_TITLE = new Color(31, 94, 66, 255);
      var HULEBU_META_FLOW_BODY = new Color(92, 58, 40, 255);
      var HULEBU_META_FLOW_MUTED = new Color(105, 70, 42, 255);
      var HULEBU_META_FLOW_ACCENT = new Color(116, 51, 35, 255);
      var HULEBU_META_FLOW_PRIMARY = new Color(42, 134, 103, 255);
      var HULEBU_META_FLOW_PRIMARY_TEXT = new Color(255, 252, 242, 255);
      var HULEBU_META_FLOW_SOFT_GREEN = new Color(228, 242, 224, 255);
      var HULEBU_META_FLOW_SOFT_CORAL = new Color(255, 232, 220, 255);
      var HULEBU_META_UPGRADE_COSTS = {
        reserveBonus: [80, 240],
        shieldBonus: [120, 260, 420],
        toolBonus: [100, 220, 360],
        riverBonus: [90, 210, 360],
        startingCoins: [70, 160, 300],
        visionBonus: [80, 180, 320]
      };
      var HULEBU_META_UPGRADE_MAX_LEVELS = {
        reserveBonus: HULEBU_META_UPGRADE_COSTS.reserveBonus.length,
        shieldBonus: HULEBU_META_UPGRADE_COSTS.shieldBonus.length,
        toolBonus: HULEBU_META_UPGRADE_COSTS.toolBonus.length,
        riverBonus: HULEBU_META_UPGRADE_COSTS.riverBonus.length,
        startingCoins: HULEBU_META_UPGRADE_COSTS.startingCoins.length,
        visionBonus: HULEBU_META_UPGRADE_COSTS.visionBonus.length
      };
      var HULEBU_ACTIVE_RUN_STORAGE_KEY = "hulebu-cocos-active-run";
      var HULEBU_LAST_SETTLEMENT_STORAGE_KEY = "hulebu-cocos-last-settlement";
      var HULEBU_META_PROGRESS_STORAGE_KEY = "hulebu-cocos-meta-progress";
      var HULEBU_META_PROFILE_STORAGE_KEY = "hulebu-cocos-meta-profile";
      var HULEBU_ACHIEVEMENTS_STORAGE_KEY = "hulebu-cocos-achievements";
      var HULEBU_ACCOUNT_PROGRESS_ENDPOINT = "/api/games/hulebu/progress";
      var HULEBU_BOARD_REVISION = "overlap-eight-percent-2026-08-11";
      var HULEBU_TUTORIAL_LEVEL_COUNT = 5;
      var HULEBU_TUTORIAL_TITLES = ["选牌与碰", "顺子与吃", "四张与杠", "多组合选择", "满槽救场"];
      var HULEBU_ACHIEVEMENTS = [{
        id: "mainline-first-clear",
        title: "主线首通",
        description: "完成一轮主线通关。",
        hint: "把 20 关主线打穿一次。"
      }, {
        id: "boss-hulebu-king",
        title: "胡了卜王",
        description: "击破第 20 关终章 Boss。",
        hint: "在主线终章拿下胡了卜王。"
      }, {
        id: "endless-first-step",
        title: "无尽起步",
        description: "首次进入无尽牌山。",
        hint: "把无尽面板点开并打到第 21 层起步。"
      }, {
        id: "endless-layer-25",
        title: "冲到 25 层",
        description: "无尽最高层达到第 25 层。",
        hint: "继续往后冲到第 25 层。"
      }, {
        id: "daily-first-checkin",
        title: "每日打卡",
        description: "第一次挑战每日牌局。",
        hint: "今天先开一局每日。"
      }, {
        id: "daily-clear",
        title: "每日完成",
        description: "任意一天完成过每日牌局。",
        hint: "把当天的每日打穿一次。"
      }, {
        id: "upgrade-first-buy",
        title: "第一次升级",
        description: "买下任意一项局外升级。",
        hint: "先花一次铜钱。"
      }, {
        id: "ascension-west-clear",
        title: "西风立住",
        description: "把高阶推进到西风场并完成过结算。",
        hint: "先把高阶周目推进到第三档。"
      }];
      var GameSceneController = exports('GameSceneController', (_dec = ccclass("GameSceneController"), _dec2 = property(BoardLayerBinder), _dec3 = property(SlotLayerBinder), _dec4 = property(ComboBarBinder), _dec5 = property(MeldRiverLayerBinder), _dec6 = property(HudBinder), _dec7 = property(Node), _dec(_class = (_class2 = /*#__PURE__*/function (_Component) {
        _inheritsLoose(GameSceneController, _Component);
        function GameSceneController() {
          var _this;
          for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
            args[_key] = arguments[_key];
          }
          _this = _Component.call.apply(_Component, [this].concat(args)) || this;
          _initializerDefineProperty(_this, "boardLayer", _descriptor, _assertThisInitialized(_this));
          _initializerDefineProperty(_this, "slotLayer", _descriptor2, _assertThisInitialized(_this));
          _initializerDefineProperty(_this, "comboBar", _descriptor3, _assertThisInitialized(_this));
          _initializerDefineProperty(_this, "meldRiverLayer", _descriptor4, _assertThisInitialized(_this));
          _initializerDefineProperty(_this, "hud", _descriptor5, _assertThisInitialized(_this));
          _initializerDefineProperty(_this, "rewardOverlay", _descriptor6, _assertThisInitialized(_this));
          _initializerDefineProperty(_this, "autoLoadSampleScene", _descriptor7, _assertThisInitialized(_this));
          _initializerDefineProperty(_this, "loadConfiguredLevelOnStart", _descriptor8, _assertThisInitialized(_this));
          _this.latestSceneModel = null;
          _this.latestLayout = null;
          _this.runtimeState = null;
          _this.runStateMachine = new RunStateMachine("bossIntro");
          _this.gameCoordinator = new GameCoordinator(_this.runStateMachine);
          _this.contentRepository = new ContentRepository(HULEBU_LEGACY_CONTENT_SOURCE, 1, [HULEBU_LEGACY_CONTENT_SOURCE.manifest.contentVersion]);
          _this.activeRunStorage = {
            getItem: function getItem(key) {
              return sys.localStorage.getItem(key);
            },
            setItem: function setItem(key, value) {
              return sys.localStorage.setItem(key, value);
            },
            removeItem: function removeItem(key) {
              return sys.localStorage.removeItem(key);
            }
          };
          _this.activeRunSaveService = _this.createActiveRunSaveService(_this.activeRunStorage);
          _this.tileSpriteCatalog = new HulebuTileSpriteCatalog();
          _this.authAdapter = new HulebuPreviewAuthAdapter();
          _this.mascotGuide = null;
          _this.lastMascotHint = "";
          _this.counterTouchEndHandler = function (event) {
            return _this.handleCounterInputEnd(event.getUILocation());
          };
          _this.counterMouseUpHandler = function (event) {
            return _this.handleCounterInputEnd(event.getUILocation());
          };
          _this.counterExpanded = false;
          _this.lastCounterToggleAt = 0;
          _this.currentLevelIndex = 0;
          _this.currentDisplayLevelOrder = 1;
          _this.runProfile = HULEBU_MAINLINE_RUN_PROFILE;
          _this.gamePhase = "playing";
          _this.pendingRewardLevelIndex = null;
          _this.pendingEventLevelIndex = null;
          _this.pendingRunProfile = null;
          _this.selectedAdvancedAbility = null;
          _this.eventSeenLevelOrders = new Set();
          _this.pendingComboChoice = null;
          _this.runRewards = createHulebuRunRewardState();
          _this.levelEventModifiers = createHulebuLevelModifierState();
          _this.metaUpgrades = createHulebuMetaUpgradeState();
          _this.metaCoins = HULEBU_META_INITIAL_COINS;
          _this.runArchetype = createHulebuRunArchetypeState();
          _this.activeRunSnapshot = null;
          _this.lastSettlementSnapshot = null;
          _this.metaProgress = createDefaultMetaProgressSnapshot();
          _this.achievements = {};
          _this.accountSyncState = "local";
          _this.accountSyncMessage = "账号：当前使用本地档案";
          _this.accountSyncPromise = null;
          _this.accountSyncTimer = null;
          _this.suppressAccountSyncPush = false;
          _this.activeRunStorageBlocked = false;
          _this.tutorialReplayMode = false;
          _this.metaFlowHitAreas = [];
          return _this;
        }
        var _proto = GameSceneController.prototype;
        _proto.createActiveRunSaveService = function createActiveRunSaveService(storage) {
          var _this2 = this;
          return new SaveService({
            key: HULEBU_ACTIVE_RUN_STORAGE_KEY,
            storage: storage,
            codec: {
              encode: function encode(value) {
                return value;
              },
              decode: function decode(value) {
                return value;
              }
            },
            validate: function validate(value) {
              return _this2.validateActiveRunSnapshot(value);
            },
            canPersist: function canPersist(value) {
              return isPersistableRunPhase(value.coordinatorSnapshot.phase);
            },
            schemaVersion: 1,
            contentVersion: HULEBU_LEGACY_CONTENT_SOURCE.manifest.contentVersion,
            migrations: {
              0: function _(value) {
                return _this2.migrateLegacyActiveRunSnapshot(value);
              }
            },
            now: function now() {
              return new Date().toISOString();
            }
          });
        };
        _proto.validateActiveRunSnapshot = function validateActiveRunSnapshot(value) {
          var _snapshot$metaCoins, _snapshot$pendingRunP;
          if (!value || typeof value !== "object") {
            throw new Error("Active run snapshot must be an object.");
          }
          var snapshot = value;
          if (snapshot.boardRevision !== HULEBU_BOARD_REVISION) {
            throw new Error("Active run snapshot has an incompatible board revision.");
          }
          if (!isHulebuRunProfile(snapshot.runProfile) || snapshot.pendingRunProfile !== null && !isHulebuRunProfile(snapshot.pendingRunProfile) || typeof snapshot.currentDisplayLevelOrder !== "number" || !Number.isInteger(snapshot.currentDisplayLevelOrder) || snapshot.currentDisplayLevelOrder < 1) {
            throw new Error("Active run snapshot is missing its run profile or level order.");
          }
          if (!isResumableRunPhase(snapshot.resumablePhase) || typeof snapshot.updatedAt !== "string" || snapshot.updatedAt.length === 0 || !HULEBU_RUN_ARCHETYPES.some(function (archetype) {
            return archetype.id === snapshot.runArchetypeId;
          }) || snapshot.selectedAdvancedAbilityId !== null && typeof snapshot.selectedAdvancedAbilityId !== "string") {
            throw new Error("Active run snapshot has invalid run context.");
          }
          var knownRewardIds = new Set(this.contentRepository.manifest.rewardIds);
          validateRunRewardState(snapshot.runRewards, knownRewardIds);
          validateMetaUpgradeState(snapshot.metaUpgrades);
          if (!Number.isInteger(snapshot.metaCoins) || ((_snapshot$metaCoins = snapshot.metaCoins) != null ? _snapshot$metaCoins : -1) < 0) {
            throw new Error("Active run snapshot has invalid meta coins.");
          }
          if (!Array.isArray(snapshot.eventSeenLevelOrders) || snapshot.eventSeenLevelOrders.some(function (levelOrder) {
            return !Number.isInteger(levelOrder) || levelOrder < 1;
          }) || new Set(snapshot.eventSeenLevelOrders).size !== snapshot.eventSeenLevelOrders.length) {
            throw new Error("Active run snapshot has invalid event history.");
          }
          var effectiveProfile = (_snapshot$pendingRunP = snapshot.pendingRunProfile) != null ? _snapshot$pendingRunP : snapshot.runProfile;
          if (snapshot.selectedAdvancedAbilityId !== null && !getHulebuAdvancedAbilityChoices(effectiveProfile).some(function (choice) {
            return choice.id === snapshot.selectedAdvancedAbilityId;
          })) {
            throw new Error("Active run snapshot has an unknown advanced ability.");
          }
          var requiresRetainedRuntime = snapshot.resumablePhase === "reward" || snapshot.resumablePhase === "event" || snapshot.resumablePhase === "cleared";
          if (requiresRetainedRuntime && !snapshot.runtimeSnapshot) {
            throw new Error("Resumable flow requires a retained runtime snapshot.");
          }
          if (!snapshot.coordinatorSnapshot || typeof snapshot.coordinatorSnapshot !== "object") {
            throw new Error("Active run snapshot has an invalid coordinator snapshot.");
          }
          if (!isResumableCoordinatorPhase(snapshot.resumablePhase, snapshot.coordinatorSnapshot.phase)) {
            throw new Error("Active run snapshot phases do not match.");
          }
          var levelIndex = getHulebuLevelIndexForRunOrder(snapshot.runProfile, snapshot.currentDisplayLevelOrder);
          var boundedLevelIndex = Math.min(Math.max(0, levelIndex), this.contentRepository.getLevelCount() - 1);
          var levelConfig = this.contentRepository.createRuntimeLevel(boundedLevelIndex, snapshot.runProfile, snapshot.currentDisplayLevelOrder);
          validateCoordinatorChoiceContext(snapshot.coordinatorSnapshot, snapshot.runProfile, snapshot.currentDisplayLevelOrder, snapshot.runArchetypeId, levelConfig, this.contentRepository.getLevelCount(), knownRewardIds);
          if (snapshot.runtimeSnapshot) {
            assertValidHulebuRuntimeSnapshot(levelConfig, snapshot.runtimeSnapshot, snapshot.runRewards, snapshot.metaUpgrades);
          }
          var session = null;
          if (snapshot.coordinatorSnapshot.sessionSnapshot) {
            if (!snapshot.runtimeSnapshot) {
              throw new Error("Coordinator session requires a matching runtime snapshot.");
            }
            var runtimeState = HulebuRuntimeState.fromSnapshot(levelConfig, snapshot.runtimeSnapshot, snapshot.runRewards, createHulebuLevelModifierState(), snapshot.metaUpgrades, createHulebuRunArchetypeState(snapshot.runArchetypeId));
            session = new GameSession(runtimeState, snapshot.coordinatorSnapshot.sessionSnapshot.revision);
          }
          GameCoordinator.restore(snapshot.coordinatorSnapshot, session);
          return value;
        };
        _proto.migrateLegacyActiveRunSnapshot = function migrateLegacyActiveRunSnapshot(value) {
          if (!value || typeof value !== "object") {
            return value;
          }
          var legacy = value;
          if (legacy.coordinatorSnapshot) {
            return value;
          }
          if (!isHulebuRunProfile(legacy.runProfile)) {
            throw new Error("Legacy active run snapshot has an invalid run profile.");
          }
          var resumablePhase = resolveResumableRunPhase(legacy.resumablePhase);
          var coordinatorPhase = resumablePhase === "cleared" ? "encounterCleared" : resumablePhase === "reward" ? "rewardChoice" : resumablePhase === "event" ? "eventChoice" : resumablePhase === "advancedAbility" || resumablePhase === "archetype" ? "bossIntro" : resumablePhase === "settlement" ? "settlement" : "playing.idle";
          var currentDisplayLevelOrder = typeof legacy.currentDisplayLevelOrder === "number" ? legacy.currentDisplayLevelOrder : 1;
          var runArchetypeId = HULEBU_RUN_ARCHETYPES.some(function (archetype) {
            return archetype.id === legacy.runArchetypeId;
          }) ? legacy.runArchetypeId : "peng";
          var levelIndex = getHulebuLevelIndexForRunOrder(legacy.runProfile, currentDisplayLevelOrder);
          var boundedLevelIndex = Math.min(Math.max(0, levelIndex), this.contentRepository.getLevelCount() - 1);
          var levelConfig = this.contentRepository.createRuntimeLevel(boundedLevelIndex, legacy.runProfile, currentDisplayLevelOrder);
          var legacyTargetLevelOrder = currentDisplayLevelOrder + 1;
          var legacyTargetFlowLevelOrder = getFlowLevelOrderForSnapshot(legacy.runProfile, legacyTargetLevelOrder, this.contentRepository.getLevelCount());
          var runRewards = cloneRunRewardState(legacy.runRewards);
          var metaUpgrades = cloneMetaUpgradeState(legacy.metaUpgrades);
          var runtimeSnapshot = null;
          if (legacy.runtimeSnapshot !== null && legacy.runtimeSnapshot !== undefined) {
            assertValidHulebuRuntimeSnapshot(levelConfig, legacy.runtimeSnapshot, runRewards, metaUpgrades);
            runtimeSnapshot = normalizeHulebuRuntimeSnapshot(levelConfig, legacy.runtimeSnapshot, runRewards, createHulebuLevelModifierState(), metaUpgrades, createHulebuRunArchetypeState(runArchetypeId));
          }
          var rewardChoices = coordinatorPhase === "rewardChoice" ? getHulebuRewardChoicesForRun(legacy.runProfile, levelConfig) : [];
          var eventChoices = coordinatorPhase === "eventChoice" ? getHulebuSpecialEventChoices(legacyTargetFlowLevelOrder, legacy.runProfile, runArchetypeId).map(function (choice) {
            return choice.id;
          }) : [];
          var requiresSession = coordinatorPhase === "playing.idle" || coordinatorPhase === "encounterCleared";
          return {
            boardRevision: legacy.boardRevision,
            runProfile: legacy.runProfile,
            pendingRunProfile: isHulebuRunProfile(legacy.pendingRunProfile) ? legacy.pendingRunProfile : null,
            currentDisplayLevelOrder: currentDisplayLevelOrder,
            resumablePhase: resumablePhase,
            updatedAt: typeof legacy.updatedAt === "string" && legacy.updatedAt ? legacy.updatedAt : new Date().toISOString(),
            runRewards: runRewards,
            metaUpgrades: metaUpgrades,
            metaCoins: typeof legacy.metaCoins === "number" ? legacy.metaCoins : HULEBU_META_INITIAL_COINS,
            runArchetypeId: runArchetypeId,
            selectedAdvancedAbilityId: typeof legacy.selectedAdvancedAbilityId === "string" ? legacy.selectedAdvancedAbilityId : null,
            eventSeenLevelOrders: Array.isArray(legacy.eventSeenLevelOrders) ? Array.from(new Set(legacy.eventSeenLevelOrders.filter(function (levelOrder) {
              return Number.isInteger(levelOrder) && levelOrder > 0;
            }))) : [],
            runtimeSnapshot: runtimeSnapshot,
            coordinatorSnapshot: {
              schemaVersion: 1,
              phase: coordinatorPhase,
              sessionSnapshot: requiresSession && runtimeSnapshot ? {
                schemaVersion: 1,
                revision: 0,
                levelOrder: currentDisplayLevelOrder,
                status: coordinatorPhase === "encounterCleared" ? "cleared" : "playing",
                runtime: runtimeSnapshot
              } : null,
              context: {
                targetLevelOrder: coordinatorPhase === "rewardChoice" ? legacyTargetLevelOrder : coordinatorPhase === "eventChoice" ? legacyTargetLevelOrder : null,
                rewardCandidateIds: rewardChoices,
                eventOptionIds: eventChoices,
                pendingCombo: null,
                pauseReturnPhase: null
              }
            }
          };
        };
        _proto.start = function start() {
          var _this$rewardOverlay;
          this.exposeBrowserDebugApi();
          var visibleSize = this.ensureCanvasHost();
          // The authored scene keeps the canvas node offset; meta-flow overlays
          // are laid out in world space from the screen center, so normalize here.
          this.node.setPosition(0, 0, this.node.getPosition().z);
          this.bindCounterInputEvents();
          this.latestLayout = visibleSize;
          this.ensureVisualShell(visibleSize);
          this.ensureLayerReferences();
          (_this$rewardOverlay = this.rewardOverlay) == null || _this$rewardOverlay.setPosition(0, 0, 0);
          if (this.rewardOverlay) {
            this.rewardOverlay.active = false;
          }
          if (this.latestSceneModel) {
            this.applySceneModel(this.latestSceneModel);
            return;
          }

          // The formal scene may keep the sample flag for editor previews, but the
          // configured flow must win whenever it is enabled.
          if (this.loadConfiguredLevelOnStart || this.autoLoadSampleScene) {
            this.activeRunSnapshot = this.loadActiveRunSnapshot();
            this.lastSettlementSnapshot = this.readLastSettlementSnapshot();
            this.metaProgress = this.readMetaProgressSnapshot();
            var metaProfile = this.readMetaProfileSnapshot();
            this.metaCoins = metaProfile.metaCoins;
            this.metaUpgrades = cloneMetaUpgradeState(metaProfile.metaUpgrades);
            this.achievements = this.readAchievementSnapshot();
            this.enterDefaultTutorialLevel();
            if (!this.activeRunStorageBlocked) {
              this.syncAccountProgressOnLobbyEntry();
            }
            return;
          }
          if (this.autoLoadSampleScene) {
            this.applySceneModel(createHulebuSampleSceneModelForLayout(visibleSize));
          }
        };
        _proto.onDestroy = function onDestroy() {
          this.unbindCounterInputEvents();
        };
        _proto.applySceneModel = function applySceneModel(sceneModel) {
          var _this$boardLayer, _this$slotLayer, _this$slotLayer2, _this$slotLayer3, _this$meldRiverLayer, _this$meldRiverLayer2, _this$comboBar;
          this.exposeBrowserDebugApi();
          this.ensureLayerReferences();
          this.bindInputHandlers();
          this.latestSceneModel = sceneModel;
          (_this$boardLayer = this.boardLayer) == null || _this$boardLayer.applyBoardNodes(sceneModel.boardNodes);
          var discardSelectionActive = this.runStateMachine.phase === "playing.discardChoosing";
          (_this$slotLayer = this.slotLayer) == null || _this$slotLayer.setDiscardSelectionActive(discardSelectionActive);
          (_this$slotLayer2 = this.slotLayer) == null || _this$slotLayer2.applySlotNodes(sceneModel.slotNodes, []);
          (_this$slotLayer3 = this.slotLayer) == null || _this$slotLayer3.applyRiverNodes(sceneModel.riverNodes);
          (_this$meldRiverLayer = this.meldRiverLayer) == null || _this$meldRiverLayer.setDiscardSelectionActive(discardSelectionActive);
          (_this$meldRiverLayer2 = this.meldRiverLayer) == null || _this$meldRiverLayer2.applyMeldRiverNodes(sceneModel.openMeldNodes, sceneModel.riverNodes);
          (_this$comboBar = this.comboBar) == null || _this$comboBar.applyComboControls(sceneModel.comboControls);
          this.applyShellHud(sceneModel.hud);
          this.updateMascotGuide(sceneModel);
          if (this.hud) {
            this.hud.node.active = false;
          }
        };
        _proto.updateMascotGuide = function updateMascotGuide(sceneModel) {
          if (this.gamePhase !== "playing") {
            this.hideMascotGuide();
            return;
          }
          var copy = this.resolveTutorialGuideCopy(sceneModel);
          if (!copy) {
            this.hideMascotGuide();
            return;
          }
          var hintKey = copy.title + ":" + copy.body;
          if (hintKey === this.lastMascotHint) {
            return;
          }
          this.lastMascotHint = hintKey;
          var hasAction = sceneModel.comboControls.some(function (control) {
            return control.interactable;
          });
          this.showMascotHint(this.ensureToolOverlayRoot(), copy.body, hasAction ? "guide" : "think", 3600);
        };
        _proto.showMascotHint = function showMascotHint(root, text, state, durationMs) {
          var _mascotRoot$getCompon;
          if (state === void 0) {
            state = "guide";
          }
          if (durationMs === void 0) {
            durationMs = 3200;
          }
          var mascotRoot = this.ensureChild(root, "MascotGuideRoot");
          mascotRoot.layer = root.layer;
          mascotRoot.active = true;
          this.mascotGuide = (_mascotRoot$getCompon = mascotRoot.getComponent(HulebuMascotGuide)) != null ? _mascotRoot$getCompon : mascotRoot.addComponent(HulebuMascotGuide);
          this.mascotGuide.showHint(text, state, durationMs);
        };
        _proto.hideMascotGuide = function hideMascotGuide() {
          var _this$mascotGuide;
          this.lastMascotHint = "";
          (_this$mascotGuide = this.mascotGuide) == null || _this$mascotGuide.hide();
        };
        _proto.exposeBrowserDebugApi = function exposeBrowserDebugApi() {
          var _this3 = this;
          if (typeof window === "undefined") {
            return;
          }
          globalThis.__HULEBU_DEBUG__ = {
            getSceneModel: function getSceneModel() {
              return _this3.latestSceneModel;
            },
            getPhase: function getPhase() {
              return _this3.gamePhase;
            },
            getLayoutDiagnostics: function getLayoutDiagnostics() {
              var _this3$latestLayout, _this3$rewardOverlay, _camera$orthoHeight;
              var layout = (_this3$latestLayout = _this3.latestLayout) != null ? _this3$latestLayout : resolveHulebuRuntimeLayout();
              var cameraNode = _this3.node.getChildByName(RUNTIME_CAMERA_NAME);
              var camera = cameraNode == null ? void 0 : cameraNode.getComponent(Camera);
              var backdrop = (_this3$rewardOverlay = _this3.rewardOverlay) == null ? void 0 : _this3$rewardOverlay.getChildByName("MetaFlowScene");
              var backdropTransform = backdrop == null ? void 0 : backdrop.getComponent(UITransform);
              var canvasTransform = _this3.node.getComponent(UITransform);
              return {
                layout: layout,
                canvasPosition: _extends({}, _this3.node.position),
                canvasWorldPosition: _extends({}, _this3.node.worldPosition),
                canvasSize: canvasTransform ? _extends({}, canvasTransform.contentSize) : null,
                cameraPosition: cameraNode ? _extends({}, cameraNode.position) : null,
                cameraOrthoHeight: (_camera$orthoHeight = camera == null ? void 0 : camera.orthoHeight) != null ? _camera$orthoHeight : null,
                cameraRect: camera ? _extends({}, camera.rect) : null,
                overlayPosition: _this3.rewardOverlay ? _extends({}, _this3.rewardOverlay.position) : null,
                backdropPosition: backdrop ? _extends({}, backdrop.position) : null,
                backdropSize: backdropTransform ? _extends({}, backdropTransform.contentSize) : null
              };
            },
            startMainlineRun: function startMainlineRun() {
              return _this3.startMainlineRun();
            },
            startLevel: function startLevel(displayLevelOrder) {
              return _this3.startLevel(displayLevelOrder);
            },
            selectTile: function selectTile(tileId) {
              return _this3.handleTileClick(tileId);
            }
          };
        };
        _proto.selectTile = function selectTile(tileId) {
          this.handleTileClick(tileId);
          console.log("[Hulebu] select tile: " + tileId);
        };
        _proto.executeCombo = function executeCombo(candidateKey) {
          if (!candidateKey) {
            return;
          }
          var combo = candidateKey.split(":")[0];
          this.handleComboClick(combo);
          console.log("[Hulebu] execute combo: " + candidateKey);
        };
        _proto.pickReward = function pickReward(rewardId) {
          var context = this.gameCoordinator.snapshot().context;
          if (this.gamePhase === "reward" && context.rewardCandidateIds.includes(rewardId)) {
            var _this$pendingRewardLe;
            console.log("[Hulebu] pick reward: " + rewardId);
            this.runRewards = applyHulebuRewardToRunState(this.runRewards, rewardId);
            this.startNextLevel((_this$pendingRewardLe = this.pendingRewardLevelIndex) != null ? _this$pendingRewardLe : this.currentLevelIndex + 1);
            return;
          }
          console.log("[Hulebu] pick reward: " + rewardId);
        };
        _proto.pickSpecialEvent = function pickSpecialEvent(eventId) {
          var context = this.gameCoordinator.snapshot().context;
          if (this.gamePhase === "event" && context.eventOptionIds.includes(eventId)) {
            var _this$pendingEventLev;
            console.log("[Hulebu] pick event: " + eventId);
            this.levelEventModifiers = applyHulebuSpecialEventToLevelState(createHulebuLevelModifierState(), eventId);
            var nextDisplayOrder = (_this$pendingEventLev = this.pendingEventLevelIndex) != null ? _this$pendingEventLev : this.currentDisplayLevelOrder;
            this.eventSeenLevelOrders.add(nextDisplayOrder);
            this.startLevel(nextDisplayOrder);
            return;
          }
          console.log("[Hulebu] pick event: " + eventId);
        };
        _proto.startMainlineRun = function startMainlineRun() {
          this.startRunWithProfile(HULEBU_MAINLINE_RUN_PROFILE);
        };
        _proto.startEndlessRun = function startEndlessRun() {
          this.startRunWithProfile({
            mode: "endless",
            displayName: "无尽",
            startOrder: 21
          });
        };
        _proto.startDailyRun = function startDailyRun(dailySeed) {
          if (dailySeed === void 0) {
            dailySeed = this.getTodaySeed();
          }
          this.persistDailyParticipation(dailySeed);
          this.persistAchievements({
            "daily-first-checkin": this.createAchievementTimestamp()
          });
          this.startRunWithProfile(createHulebuDailyRunProfile(dailySeed));
        };
        _proto.startAdvancedRun = function startAdvancedRun(tier) {
          this.startRunWithProfile(createHulebuAdvancedRunProfile(tier));
        };
        _proto.applyMetaUpgrades = function applyMetaUpgrades(upgrades) {
          this.metaUpgrades = _extends({}, this.metaUpgrades, upgrades);
          this.persistMetaProfile();
        };
        _proto.selectRunArchetype = function selectRunArchetype(archetypeId) {
          this.runArchetype = createHulebuRunArchetypeState(archetypeId);
        };
        _proto.openMetaUpgradePanel = function openMetaUpgradePanel() {
          this.showMetaUpgradeOverlay();
        };
        _proto.pickRunArchetype = function pickRunArchetype(archetypeId) {
          console.log("[Hulebu] pick run archetype: " + archetypeId);
          this.completeRunArchetypeSelection(archetypeId);
        };
        _proto.pickAdvancedAbility = function pickAdvancedAbility(abilityId) {
          var _this$pendingRunProfi, _getHulebuAdvancedAbi;
          console.log("[Hulebu] pick advanced ability: " + abilityId);
          var profile = (_this$pendingRunProfi = this.pendingRunProfile) != null ? _this$pendingRunProfi : this.runProfile;
          var ability = (_getHulebuAdvancedAbi = getHulebuAdvancedAbilityChoices(profile).find(function (choice) {
            return choice.id === abilityId;
          })) != null ? _getHulebuAdvancedAbi : null;
          if (!ability) {
            return;
          }
          this.selectedAdvancedAbility = ability;
          this.gamePhase = "archetype";
          this.showRunArchetypeOverlay();
        };
        _proto.returnToLobby = function returnToLobby() {
          this.tutorialReplayMode = false;
          this.detachRuntimeState();
          this.pendingRunProfile = null;
          this.selectedAdvancedAbility = null;
          this.pendingRewardLevelIndex = null;
          this.pendingEventLevelIndex = null;
          this.activeRunSnapshot = this.loadActiveRunSnapshot();
          this.lastSettlementSnapshot = this.readLastSettlementSnapshot();
          this.metaProgress = this.readMetaProgressSnapshot();
          var metaProfile = this.readMetaProfileSnapshot();
          this.metaCoins = metaProfile.metaCoins;
          this.metaUpgrades = cloneMetaUpgradeState(metaProfile.metaUpgrades);
          this.achievements = this.readAchievementSnapshot();
          this.gamePhase = "lobby";
          this.showLobbyOverlay();
          if (!this.activeRunStorageBlocked) {
            this.syncAccountProgressOnLobbyEntry();
          }
        };
        _proto.enterDefaultTutorialLevel = function enterDefaultTutorialLevel() {
          if (this.activeRunStorageBlocked) {
            this.accountSyncState = "error";
            this.accountSyncMessage = "账号：本地进行中存档读取失败，请重试";
            this.gamePhase = "lobby";
            this.showLobbyOverlay();
            return;
          }
          this.showTitleOverlay();
        };
        _proto.resumeActiveRun = function resumeActiveRun() {
          var _this$activeRunSnapsh,
            _snapshot$pendingRunP2,
            _this4 = this;
          this.tutorialReplayMode = false;
          var snapshot = (_this$activeRunSnapsh = this.activeRunSnapshot) != null ? _this$activeRunSnapsh : this.loadActiveRunSnapshot();
          if (!snapshot) {
            this.showLobbyOverlay();
            return;
          }
          this.metaUpgrades = cloneMetaUpgradeState(snapshot.metaUpgrades);
          this.metaCoins = snapshot.metaCoins;
          this.runRewards = cloneRunRewardState(snapshot.runRewards);
          this.runProfile = snapshot.runProfile;
          this.runArchetype = createHulebuRunArchetypeState(snapshot.runArchetypeId);
          var effectiveRunProfile = (_snapshot$pendingRunP2 = snapshot.pendingRunProfile) != null ? _snapshot$pendingRunP2 : snapshot.runProfile;
          this.selectedAdvancedAbility = this.resolveAdvancedAbilityById(effectiveRunProfile, snapshot.selectedAdvancedAbilityId);
          this.eventSeenLevelOrders.clear();
          snapshot.eventSeenLevelOrders.forEach(function (levelOrder) {
            return _this4.eventSeenLevelOrders.add(levelOrder);
          });
          this.pendingRunProfile = snapshot.pendingRunProfile ? _extends({}, snapshot.pendingRunProfile) : null;
          if (snapshot.resumablePhase === "settlement") {
            this.resumeSettlementPhase(snapshot);
            return;
          }
          if (snapshot.resumablePhase === "advancedAbility") {
            this.resumeAdvancedAbilityPhase(snapshot);
            return;
          }
          if (snapshot.resumablePhase === "archetype") {
            this.resumeArchetypePhase(snapshot);
            return;
          }
          if (snapshot.resumablePhase === "event") {
            this.resumeEventPhase(snapshot);
            return;
          }
          if (snapshot.resumablePhase === "reward") {
            this.resumeRewardPhase(snapshot);
            return;
          }
          if (snapshot.resumablePhase === "cleared") {
            this.resumeClearedPhase(snapshot);
            return;
          }
          if (snapshot.runtimeSnapshot) {
            this.resumeRuntimeSnapshot(snapshot);
            return;
          }
          this.startLevel(snapshot.currentDisplayLevelOrder);
        };
        _proto.ensureLayerReferences = function ensureLayerReferences() {
          var _this$boardLayer2, _this$slotLayer4, _this$meldRiverLayer3, _this$comboBar2, _this$hud, _this$rewardOverlay2;
          this.boardLayer = (_this$boardLayer2 = this.boardLayer) != null ? _this$boardLayer2 : this.findComponent("BoardRoot", BoardLayerBinder);
          this.slotLayer = (_this$slotLayer4 = this.slotLayer) != null ? _this$slotLayer4 : this.findComponent("SlotRoot", SlotLayerBinder);
          this.meldRiverLayer = (_this$meldRiverLayer3 = this.meldRiverLayer) != null ? _this$meldRiverLayer3 : this.ensureMeldRiverLayer();
          this.comboBar = (_this$comboBar2 = this.comboBar) != null ? _this$comboBar2 : this.findComponent("ComboRoot", ComboBarBinder);
          this.hud = (_this$hud = this.hud) != null ? _this$hud : this.findComponent("HudRoot", HudBinder);
          this.rewardOverlay = (_this$rewardOverlay2 = this.rewardOverlay) != null ? _this$rewardOverlay2 : this.node.getChildByName("RewardOverlay");
        };
        _proto.bindInputHandlers = function bindInputHandlers() {
          var _this$boardLayer3,
            _this5 = this,
            _this$slotLayer5,
            _this$comboBar3;
          (_this$boardLayer3 = this.boardLayer) == null || _this$boardLayer3.setTileClickHandler(function (tileId) {
            return _this5.handleTileClick(tileId);
          });
          (_this$slotLayer5 = this.slotLayer) == null || _this$slotLayer5.setSlotClickHandler(function (slotIndex) {
            return _this5.handleSlotClick(slotIndex);
          });
          (_this$comboBar3 = this.comboBar) == null || _this$comboBar3.setComboClickHandler(function (combo) {
            return _this5.handleComboClick(combo);
          });
        };
        _proto.ensureMeldRiverLayer = function ensureMeldRiverLayer() {
          var _root$getComponent;
          var root = this.ensureChild(this.node, "MeldRiverRoot");
          root.active = true;
          root.layer = this.node.layer;
          root.setPosition(0, 0, 0);
          var boardRoot = this.node.getChildByName("BoardRoot");
          if (boardRoot) {
            root.setSiblingIndex(Math.min(this.node.children.length - 1, boardRoot.getSiblingIndex() + 1));
          }
          return (_root$getComponent = root.getComponent(MeldRiverLayerBinder)) != null ? _root$getComponent : root.addComponent(MeldRiverLayerBinder);
        };
        _proto.handleTileClick = function handleTileClick(tileId) {
          if (this.gamePhase !== "playing" || !this.runtimeState) {
            return;
          }
          this.applyCoordinatorResult(this.gameCoordinator.dispatch({
            type: "tile.select",
            tileId: tileId
          }));
        };
        _proto.handleComboClick = function handleComboClick(combo) {
          var _this$pendingComboCho;
          if (this.gamePhase !== "playing") {
            return;
          }
          if (!this.runtimeState) {
            return;
          }
          if (this.runStateMachine.phase === "playing.comboChoosing" && ((_this$pendingComboCho = this.pendingComboChoice) == null ? void 0 : _this$pendingComboCho.combo) === combo) {
            this.closeComboChoiceOverlay();
            return;
          }
          this.applyCoordinatorResult(this.gameCoordinator.dispatch({
            type: "combo.execute",
            combo: combo
          }));
        };
        _proto.handleSlotClick = function handleSlotClick(slotIndex) {
          if (this.gamePhase !== "playing" || !this.runtimeState) {
            return;
          }
          this.applyCoordinatorResult(this.gameCoordinator.dispatch({
            type: "slot.discard",
            slotIndex: slotIndex
          }));
        };
        _proto.startDiscardSelection = function startDiscardSelection() {
          if (this.gamePhase !== "playing" || !this.runtimeState) {
            return;
          }
          this.applyCoordinatorResult(this.gameCoordinator.dispatch({
            type: "tool.use",
            tool: "discard"
          }));
        };
        _proto.useShuffleTool = function useShuffleTool() {
          if (this.gamePhase !== "playing" || !this.runtimeState) {
            return;
          }
          this.applyCoordinatorResult(this.gameCoordinator.dispatch({
            type: "tool.use",
            tool: "shuffle"
          }));
        };
        _proto.useUndoTool = function useUndoTool() {
          if (this.gamePhase !== "playing" || !this.runtimeState) {
            return;
          }
          this.applyCoordinatorResult(this.gameCoordinator.dispatch({
            type: "tool.use",
            tool: "undo"
          }));
        };
        _proto.refreshRuntimeScene = function refreshRuntimeScene() {
          var _this$latestLayout;
          if (!this.runtimeState) {
            return;
          }
          var layout = (_this$latestLayout = this.latestLayout) != null ? _this$latestLayout : resolveHulebuRuntimeLayout();
          this.applySceneModel(this.runtimeState.toSceneModel(layout));
        };
        _proto.attachRuntimeState = function attachRuntimeState(runtimeState, revision) {
          if (revision === void 0) {
            revision = 0;
          }
          this.runtimeState = runtimeState;
          this.gameCoordinator.attachSession(new GameSession(runtimeState, revision));
        };
        _proto.restoreCoordinatorState = function restoreCoordinatorState(snapshot, runtimeState) {
          this.runStateMachine = RunStateMachine.restore(snapshot.phase, snapshot.context.pauseReturnPhase);
          var session = runtimeState && snapshot.sessionSnapshot ? new GameSession(runtimeState, snapshot.sessionSnapshot.revision) : null;
          this.gameCoordinator = new GameCoordinator(this.runStateMachine, session);
          this.gameCoordinator.updateContext({
            targetLevelOrder: snapshot.context.targetLevelOrder,
            rewardCandidateIds: snapshot.context.rewardCandidateIds,
            eventOptionIds: snapshot.context.eventOptionIds,
            pendingCombo: snapshot.context.pendingCombo
          });
          this.runtimeState = runtimeState;
        };
        _proto.detachRuntimeState = function detachRuntimeState() {
          if (!this.runtimeState) {
            return;
          }
          this.prepareCoordinatorForDetach();
          this.gameCoordinator.detachSession();
          this.runtimeState = null;
        };
        _proto.prepareCoordinatorForDetach = function prepareCoordinatorForDetach() {
          if (this.runStateMachine.phase === "playing.comboChoosing" || this.runStateMachine.phase === "playing.discardChoosing") {
            this.requireRunTransition("playing.idle");
          }
          if (this.runStateMachine.phase === "playing.idle") {
            this.requireRunTransition("failed");
          }
        };
        _proto.prepareCoordinatorForLevel = function prepareCoordinatorForLevel() {
          if (this.runStateMachine.phase === "encounterCleared") {
            this.requireRunTransition("bossIntro");
          }
          if (this.runStateMachine.phase === "bossIntro" || this.runStateMachine.phase === "rewardChoice" || this.runStateMachine.phase === "eventChoice" || this.runStateMachine.phase === "settlement" || this.runStateMachine.phase === "failed") {
            if (this.runtimeState) {
              this.gameCoordinator.detachSession();
              this.runtimeState = null;
            }
            this.requireRunTransition("encounterIntro");
          }
          if (this.runStateMachine.phase === "encounterIntro") {
            this.requireRunTransition("playing.tileEntering");
            this.requireRunTransition("playing.idle");
          }
        };
        _proto.requireRunTransition = function requireRunTransition(phase) {
          if (!this.runStateMachine.transition(phase)) {
            throw new Error("Invalid Controller run transition: " + this.runStateMachine.phase + " -> " + phase + ".");
          }
        };
        _proto.applyCoordinatorResult = function applyCoordinatorResult(result) {
          var _this$rewardOverlay3;
          var openedFlowOverlay = false;
          var openedDiscardSelection = false;
          for (var _iterator = _createForOfIteratorHelperLoose(result.events), _step; !(_step = _iterator()).done;) {
            var event = _step.value;
            if (event.type === "combo.choice.required") {
              this.showComboChoiceOverlay(event.combo, [].concat(event.candidates));
              openedFlowOverlay = true;
            }
            if (event.type === "level.cleared") {
              this.gamePhase = "cleared";
              this.showClearOverlay();
              openedFlowOverlay = true;
            }
            if (event.type === "level.failed") {
              this.gamePhase = "failed";
              this.showFailureOverlay();
              openedFlowOverlay = true;
            }
            if (event.type === "discard.choice.required") {
              openedDiscardSelection = true;
            }
          }
          if (result.changed && result.snapshot && this.runtimeState) {
            this.refreshRuntimeScene();
          }
          if (openedDiscardSelection && this.latestSceneModel) {
            this.applySceneModel(this.latestSceneModel);
          }
          if (openedFlowOverlay && (_this$rewardOverlay3 = this.rewardOverlay) != null && _this$rewardOverlay3.active) {
            this.rewardOverlay.setSiblingIndex(this.node.children.length - 1);
          }
          if (!openedFlowOverlay && result.accepted && result.phase === "playing.idle") {
            this.pendingComboChoice = null;
            this.hideFlowOverlay();
          }
          if (result.changed && result.persistable) {
            this.persistActiveRun();
          }
        };
        _proto.startLevel = function startLevel(displayLevelOrder) {
          var _this$latestLayout2;
          var nextLevelIndex = getHulebuLevelIndexForRunOrder(this.runProfile, displayLevelOrder);
          var maxIndex = this.contentRepository.getLevelCount() - 1;
          this.currentLevelIndex = Math.min(Math.max(0, nextLevelIndex), maxIndex);
          this.currentDisplayLevelOrder = displayLevelOrder;
          this.gamePhase = "playing";
          this.pendingRewardLevelIndex = null;
          this.pendingEventLevelIndex = null;
          this.hideFlowOverlay();
          var layout = (_this$latestLayout2 = this.latestLayout) != null ? _this$latestLayout2 : resolveHulebuRuntimeLayout();
          var levelModifiers = mergeHulebuLevelModifierStates(this.createAdvancedRunLevelModifiers(), this.levelEventModifiers);
          this.prepareCoordinatorForLevel();
          var runtimeState = new HulebuRuntimeState(this.contentRepository.createRuntimeLevel(this.currentLevelIndex, this.runProfile, displayLevelOrder), this.runRewards, levelModifiers, this.metaUpgrades, this.runArchetype);
          this.levelEventModifiers = createHulebuLevelModifierState();
          this.attachRuntimeState(runtimeState);
          this.ensureVisualShell(layout, this.runtimeState.getLevelOrder());
          this.applySceneModel(this.runtimeState.toSceneModel(layout));
          this.persistActiveRun();
        };
        _proto.createAdvancedRunLevelModifiers = function createAdvancedRunLevelModifiers() {
          var pressure = getHulebuAdvancedRunPressureConfig(this.runProfile);
          var modifiers = createHulebuLevelModifierState();
          if (!pressure && !this.selectedAdvancedAbility) {
            return modifiers;
          }
          if (pressure) {
            var _pressure$toolBonus$s, _pressure$toolBonus$u, _pressure$toolBonus$d, _pressure$toolBonus$v;
            modifiers.activeEventIds.push("advanced_" + pressure.tier);
            modifiers.coinBonus += pressure.coinBonus;
            modifiers.toolBonus.shuffle += (_pressure$toolBonus$s = pressure.toolBonus.shuffle) != null ? _pressure$toolBonus$s : 0;
            modifiers.toolBonus.undo += (_pressure$toolBonus$u = pressure.toolBonus.undo) != null ? _pressure$toolBonus$u : 0;
            modifiers.toolBonus.discard += (_pressure$toolBonus$d = pressure.toolBonus.discard) != null ? _pressure$toolBonus$d : 0;
            modifiers.toolBonus.vision += (_pressure$toolBonus$v = pressure.toolBonus.vision) != null ? _pressure$toolBonus$v : 0;
            modifiers.toolLocks = _extends({}, pressure.toolLocks);
          }
          if (this.selectedAdvancedAbility) {
            var _this$selectedAdvance, _this$selectedAdvance2, _this$selectedAdvance3, _this$selectedAdvance4;
            modifiers.activeEventIds.push("ability_" + this.selectedAdvancedAbility.id);
            modifiers.coinBonus += this.selectedAdvancedAbility.coinBonus;
            modifiers.toolBonus.shuffle += (_this$selectedAdvance = this.selectedAdvancedAbility.toolBonus.shuffle) != null ? _this$selectedAdvance : 0;
            modifiers.toolBonus.undo += (_this$selectedAdvance2 = this.selectedAdvancedAbility.toolBonus.undo) != null ? _this$selectedAdvance2 : 0;
            modifiers.toolBonus.discard += (_this$selectedAdvance3 = this.selectedAdvancedAbility.toolBonus.discard) != null ? _this$selectedAdvance3 : 0;
            modifiers.toolBonus.vision += (_this$selectedAdvance4 = this.selectedAdvancedAbility.toolBonus.vision) != null ? _this$selectedAdvance4 : 0;
            modifiers.toolLocks = _extends({}, modifiers.toolLocks, this.selectedAdvancedAbility.toolLocks);
          }
          return modifiers;
        };
        _proto.startNextLevel = function startNextLevel(displayLevelOrder) {
          if (displayLevelOrder === void 0) {
            displayLevelOrder = this.currentDisplayLevelOrder + 1;
          }
          if (shouldCompleteHulebuRunAtOrder(this.runProfile, displayLevelOrder)) {
            this.showRunCompleteOverlay();
            return;
          }
          var levelOrder = this.getDisplayLevelOrderForFlow(displayLevelOrder);
          if (HULEBU_EVENT_LEVEL_ORDERS.has(levelOrder) && !this.eventSeenLevelOrders.has(displayLevelOrder)) {
            this.pendingEventLevelIndex = displayLevelOrder;
            this.gamePhase = "event";
            this.showEventOverlay();
            return;
          }
          this.startLevel(displayLevelOrder);
        };
        _proto.continueAfterClear = function continueAfterClear() {
          if (this.gamePhase !== "cleared") {
            return;
          }
          if (this.tutorialReplayMode) {
            if (this.currentDisplayLevelOrder >= HULEBU_TUTORIAL_LEVEL_COUNT) {
              this.returnToLobby();
              return;
            }
            this.startLevel(this.currentDisplayLevelOrder + 1);
            return;
          }
          if (this.runtimeState && HULEBU_REWARD_LEVEL_ORDERS.has(this.getDisplayLevelOrderForFlow())) {
            this.pendingRewardLevelIndex = this.currentDisplayLevelOrder + 1;
            this.gamePhase = "reward";
            this.showRewardOverlay();
            return;
          }
          this.startNextLevel();
        };
        _proto.showClearOverlay = function showClearOverlay() {
          var _this$latestLayout3,
            _this$runtimeState,
            _this$latestSceneMode,
            _this$latestSceneMode2,
            _this6 = this;
          this.gamePhase = "cleared";
          this.setGameplayPresentationVisible(false);
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout3 = this.latestLayout) != null ? _this$latestLayout3 : resolveHulebuRuntimeLayout();
          var level = (_this$runtimeState = this.runtimeState) == null ? void 0 : _this$runtimeState.getLevelConfig();
          var tutorialFinished = this.tutorialReplayMode && this.currentDisplayLevelOrder >= HULEBU_TUTORIAL_LEVEL_COUNT;
          var title = tutorialFinished ? "新手教学完成" : "\u7B2C " + this.currentDisplayLevelOrder + " \u5C42\u901A\u5173";
          var subtitle = level ? level.name + " \xB7 " + level.subtitle : "牌山已清空";
          var score = stripHudPrefix((_this$latestSceneMode = (_this$latestSceneMode2 = this.latestSceneModel) == null ? void 0 : _this$latestSceneMode2.hud.scoreText) != null ? _this$latestSceneMode : "分 0", "分");
          var levelText = "" + this.currentDisplayLevelOrder;
          this.drawMetaFlowBackdrop(overlay, layout, true);
          this.drawRoundedPanel(overlay, "ClearPanel", layout.width / 2, layout.height / 2, scaleLayoutValue(348, layout.scale), scaleLayoutValue(626, layout.scale), scaleLayoutValue(24, layout.scale), new Color(5, 53, 43, 238), new Color(214, 166, 76, 255), scaleLayoutValue(2, layout.scale), layout).setSiblingIndex(2);
          this.drawMetaFlowSprite(overlay, "ClearSeal", HULEBU_META_FLOW_UI.result.victorySeal, 195, 158, 92, 92, layout);
          this.drawMetaFlowLabel(overlay, "ClearSealText", "胜", 195, 158, 60, 52, 30, new Color(33, 96, 68, 255), layout);
          this.drawMetaFlowSprite(overlay, "ClearTitle", HULEBU_META_FLOW_UI.result.victoryTitle, 195, 256, 300, 76, layout, true);
          this.drawMetaFlowLabel(overlay, "ClearTitleText", title, 195, 256, 260, 30, 19, new Color(255, 238, 190, 255), layout);
          this.drawMetaFlowLabel(overlay, "ClearSubtitle", subtitle, 195, 316, 280, 22, 11, new Color(231, 204, 150, 255), layout);
          this.drawMetaFlowSprite(overlay, "ClearStats", HULEBU_META_FLOW_UI.result.statPlaque, 195, 390, 300, 78, layout);
          var statColor = new Color(94, 59, 31, 255);
          this.drawMetaFlowLabel(overlay, "ClearStatScoreLabel", "本层得分", 108, 377, 78, 16, 10, statColor, layout);
          this.drawMetaFlowLabel(overlay, "ClearStatScoreValue", score, 108, 404, 78, 22, 16, statColor, layout);
          this.drawMetaFlowLabel(overlay, "ClearStatLevelLabel", "关卡", 195, 377, 78, 16, 10, statColor, layout);
          this.drawMetaFlowLabel(overlay, "ClearStatLevelValue", levelText, 195, 404, 78, 22, 16, statColor, layout);
          this.drawMetaFlowLabel(overlay, "ClearStatBoardLabel", "牌山", 282, 377, 78, 16, 10, statColor, layout);
          this.drawMetaFlowLabel(overlay, "ClearStatBoardValue", "已清空", 282, 404, 78, 22, 14, statColor, layout);
          this.drawMetaFlowSprite(overlay, "ClearRibbon", HULEBU_META_FLOW_UI.result.unlockRibbon, 195, 478, 286, 54, layout, true);
          this.drawMetaFlowLabel(overlay, "ClearRibbonText", tutorialFinished ? "新手流程已完成" : "下一层已经开启", 195, 478, 238, 22, 12, statColor, layout);
          this.drawMetaFlowButton(overlay, "ContinueButton", HULEBU_META_FLOW_UI.result.primaryButton, tutorialFinished ? "回到大厅" : this.tutorialReplayMode ? "下一步" : "继续", 195, 578, 210, 52, function () {
            return _this6.continueAfterClear();
          }, layout, true);
          this.showMascotHint(overlay, tutorialFinished ? "新手流程完成啦！" : "做得好，继续整理下一层牌山。", "happy", 3200);
        };
        _proto.showFailureOverlay = function showFailureOverlay() {
          var _this$latestLayout4,
            _this7 = this;
          this.gamePhase = "failed";
          this.setGameplayPresentationVisible(false);
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout4 = this.latestLayout) != null ? _this$latestLayout4 : resolveHulebuRuntimeLayout();
          this.drawMetaFlowBackdrop(overlay, layout, true);
          this.drawMetaFlowSprite(overlay, "FailureSeal", HULEBU_META_FLOW_UI.result.failureSeal, 195, 178, 92, 92, layout);
          this.drawMetaFlowLabel(overlay, "FailureSealText", "败", 195, 178, 60, 52, 30, new Color(120, 58, 38, 255), layout);
          this.drawMetaFlowSprite(overlay, "FailureTitle", HULEBU_META_FLOW_UI.result.failureTitle, 195, 278, 300, 76, layout, true);
          this.drawMetaFlowLabel(overlay, "FailureTitleText", "本关失败", 195, 278, 260, 30, 19, new Color(255, 238, 190, 255), layout);
          this.drawMetaFlowLabel(overlay, "FailureSubtitle", "牌槽已满，且没有可用组合或弃牌空间", 195, 344, 310, 22, 11, new Color(231, 204, 150, 255), layout);
          this.drawMetaFlowSprite(overlay, "FailureSuggestion", HULEBU_META_FLOW_UI.result.suggestionPanel, 195, 420, 300, 78, layout, true);
          this.drawMetaFlowLabel(overlay, "FailureSuggestionText", "调整牌序后再试一次", 195, 420, 250, 22, 12, new Color(94, 59, 31, 255), layout);
          this.drawMetaFlowButton(overlay, "FailureRestartButton", HULEBU_META_FLOW_UI.result.primaryButton, "重新开始", 195, 548, 210, 52, function () {
            return _this7.restartRun();
          }, layout, true);
          this.showMascotHint(overlay, "别急，先找能组成吃碰杠的牌，再决定是否弃牌。", "failed", 3600);
        };
        _proto.showRewardOverlay = function showRewardOverlay() {
          this.gamePhase = "reward";
          var rewardCandidateIds = this.getCurrentRewardChoices();
          if (this.runtimeState) {
            this.detachRuntimeState();
          }
          if (this.runStateMachine.phase === "encounterCleared") {
            this.requireRunTransition("rewardChoice");
          }
          this.gameCoordinator.updateContext({
            targetLevelOrder: this.pendingRewardLevelIndex,
            rewardCandidateIds: rewardCandidateIds,
            eventOptionIds: []
          });
          this.persistActiveRun();
          this.renderRewardOverlay();
        };
        _proto.renderRewardOverlay = function renderRewardOverlay() {
          var _this$latestLayout5;
          this.gamePhase = "reward";
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout5 = this.latestLayout) != null ? _this$latestLayout5 : resolveHulebuRuntimeLayout();
          this.drawOverlayPanel(overlay, layout, 368, 328);
          this.writeOverlayLabel(overlay, "OverlayTitle", "选择本局获得的奖励", 20, new Color(255, 246, 216, 255), 118);
          this.writeOverlayLabel(overlay, "OverlaySubtitle", "三选一后进入下一关", 14, new Color(232, 207, 166, 255), 88);
          this.drawRewardChoices(overlay);
        };
        _proto.showEventOverlay = function showEventOverlay() {
          var _this$pendingEventLev2;
          this.gamePhase = "event";
          var targetLevelOrder = (_this$pendingEventLev2 = this.pendingEventLevelIndex) != null ? _this$pendingEventLev2 : this.currentDisplayLevelOrder;
          var eventOptionIds = getHulebuSpecialEventChoices(this.getDisplayLevelOrderForFlow(targetLevelOrder), this.runProfile, this.runArchetype.archetypeId).map(function (choice) {
            return choice.id;
          });
          if (this.runtimeState) {
            this.detachRuntimeState();
          }
          if (this.runStateMachine.phase === "encounterCleared") {
            this.requireRunTransition("eventChoice");
          }
          this.gameCoordinator.updateContext({
            targetLevelOrder: targetLevelOrder,
            rewardCandidateIds: [],
            eventOptionIds: eventOptionIds
          });
          this.persistActiveRun();
          this.renderEventOverlay();
        };
        _proto.renderEventOverlay = function renderEventOverlay() {
          var _this$latestLayout6, _ref, _this$gameCoordinator;
          this.gamePhase = "event";
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout6 = this.latestLayout) != null ? _this$latestLayout6 : resolveHulebuRuntimeLayout();
          var displayOrder = (_ref = (_this$gameCoordinator = this.gameCoordinator.snapshot().context.targetLevelOrder) != null ? _this$gameCoordinator : this.pendingEventLevelIndex) != null ? _ref : this.currentDisplayLevelOrder;
          var levelIndex = getHulebuLevelIndexForRunOrder(this.runProfile, displayOrder);
          var level = this.contentRepository.getLevelByIndex(Math.min(Math.max(0, levelIndex), this.contentRepository.getLevelCount() - 1));
          this.drawOverlayPanel(overlay, layout, 332, 266);
          this.writeOverlayLabel(overlay, "OverlayTitle", "关前事件", 20, new Color(255, 246, 216, 255), 94);
          this.writeOverlayLabel(overlay, "OverlaySubtitle", level ? this.getRunModeLabel() + "\u7B2C " + displayOrder + " \u5C42\u524D\u9009\u62E9\u4E00\u9879" : "选择一项进入下一关", 14, new Color(232, 207, 166, 255), 64);
          this.drawEventChoices(overlay);
        };
        _proto.showComboChoiceOverlay = function showComboChoiceOverlay(combo, options) {
          if (!this.runtimeState || options.length === 0) {
            return;
          }
          this.pendingComboChoice = {
            combo: combo,
            options: options
          };
          var overlay = this.prepareFlowOverlay();
          this.drawComboChoiceOptions(overlay, combo, options);
          this.showMascotHint(overlay, "同类组合有多个选择，点一个你想消除的组合。", "guide", 3200);
        };
        _proto.restorePendingComboChoiceOverlay = function restorePendingComboChoiceOverlay(pendingCombo) {
          this.pendingComboChoice = null;
          if (this.runStateMachine.phase !== "playing.comboChoosing") {
            this.hideFlowOverlay();
            return;
          }
          if (!pendingCombo) {
            throw new Error("Restored combo choice is missing its pending context.");
          }
          this.showComboChoiceOverlay(pendingCombo.combo, pendingCombo.candidates.map(function (candidate) {
            return {
              type: candidate.type,
              key: candidate.key,
              tileIds: [].concat(candidate.tileIds),
              labels: [].concat(candidate.labels),
              prefabKeys: [].concat(candidate.prefabKeys)
            };
          }));
        };
        _proto.drawComboChoiceOptions = function drawComboChoiceOptions(overlay, combo, options) {
          var _this$latestLayout7,
            _this8 = this;
          var layout = (_this$latestLayout7 = this.latestLayout) != null ? _this$latestLayout7 : resolveHulebuRuntimeLayout();
          var anchor = this.resolveComboChoiceMenuAnchor(combo, layout);
          var visibleOptions = options.slice(0, 3);
          visibleOptions.forEach(function (option, index) {
            var labels = option.labels.join(" ");
            var button = _this8.createOverlayButton(overlay, "ComboChoice_" + index, labels || _this8.getComboDisplayName(option.type), anchor.x, anchor.y + 56 + index * 56, function () {
              return _this8.executeComboCandidateOption(option);
            }, 142, 50);
            _this8.drawComboChoiceTilePreview(button, option);
          });
        };
        _proto.resolveComboChoiceMenuAnchor = function resolveComboChoiceMenuAnchor(combo, layout) {
          var comboOrder = ["hu", "gang", "peng", "chi", "bugang"];
          var comboIndex = Math.max(0, comboOrder.indexOf(combo));
          var rawX = -142 + comboIndex * 71;
          var maxX = Math.max(0, layout.cssWidth / 2 - 77);
          var comboY = resolveHulebuPortraitZones(layout).comboY;
          return {
            x: Math.max(-maxX, Math.min(maxX, rawX)),
            y: (comboY - layout.height / 2) / layout.scale
          };
        };
        _proto.drawComboChoiceTilePreview = function drawComboChoiceTilePreview(button, option) {
          var _this$latestLayout8,
            _this9 = this;
          var layout = (_this$latestLayout8 = this.latestLayout) != null ? _this$latestLayout8 : resolveHulebuRuntimeLayout();
          var tileKeys = option.prefabKeys.slice(0, 4);
          var tileCount = Math.max(1, tileKeys.length);
          var tileWidth = scaleLayoutValue(22, layout.scale);
          var tileHeight = scaleLayoutValue(30, layout.scale);
          var gap = scaleLayoutValue(21, layout.scale);
          var startX = -((tileCount - 1) * gap) / 2;
          tileKeys.forEach(function (tileKey, index) {
            var _artNode$getComponent, _artNode$getComponent2;
            var artNode = _this9.ensureChild(button, "ComboChoiceTileArt_" + index);
            artNode.layer = button.layer;
            artNode.setPosition(new Vec3(startX + index * gap, scaleLayoutValue(9, layout.scale), 2));
            var uiTransform = (_artNode$getComponent = artNode.getComponent(UITransform)) != null ? _artNode$getComponent : artNode.addComponent(UITransform);
            uiTransform.setContentSize(tileWidth, tileHeight);
            var sprite = (_artNode$getComponent2 = artNode.getComponent(Sprite)) != null ? _artNode$getComponent2 : artNode.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            artNode.active = false;
            _this9.tileSpriteCatalog.loadTileSpriteFrame(tileKey, function (spriteFrame) {
              if (!spriteFrame) {
                artNode.active = false;
                return;
              }
              if (!safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
                return;
              }
              artNode.active = true;
            });
          });
          var label = button.getChildByName("Label");
          if (label) {
            label.setPosition(new Vec3(0, -scaleLayoutValue(14, layout.scale), 1));
          }
        };
        _proto.executeComboCandidateOption = function executeComboCandidateOption(option) {
          if (!this.runtimeState || !this.pendingComboChoice) {
            return;
          }
          this.applyCoordinatorResult(this.gameCoordinator.dispatch({
            type: "combo.choose",
            candidateId: option.key
          }));
        };
        _proto.closeComboChoiceOverlay = function closeComboChoiceOverlay() {
          if (this.runStateMachine.phase === "playing.comboChoosing") {
            this.requireRunTransition("playing.idle");
            this.gameCoordinator.updateContext({
              pendingCombo: null
            });
            this.persistActiveRun();
          }
          this.pendingComboChoice = null;
          this.hideFlowOverlay();
        };
        _proto.getComboDisplayName = function getComboDisplayName(combo) {
          var labels = {
            hu: "胡",
            gang: "杠",
            peng: "碰",
            chi: "吃",
            bugang: "补杠"
          };
          return labels[combo];
        };
        _proto.showRunArchetypeOverlay = function showRunArchetypeOverlay() {
          var _this$latestLayout9;
          this.gamePhase = "archetype";
          this.persistActiveRun();
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout9 = this.latestLayout) != null ? _this$latestLayout9 : resolveHulebuRuntimeLayout();
          this.setGameplayPresentationVisible(false);
          this.drawMetaFlowBackdrop(overlay, layout);
          this.drawMetaFlowLeftLabel(overlay, "ArchetypeTitle", "选择本局流派", 100, 62, 170, 28, 20, HULEBU_META_FLOW_TITLE, layout);
          this.drawMetaFlowLeftLabel(overlay, "ArchetypeSubtitle", "每局开局前决定本局打法", 136, 92, 232, 20, 11, HULEBU_META_FLOW_MUTED, layout);
          this.drawMetaFlowSurface(overlay, "ArchetypeCurrency", 315, 62, 108, 42, layout);
          this.applyMetaFlowArt(this.ensureChild(overlay, "ArchetypeCurrency"), HULEBU_V3_UI_SPRITES.jadeTable.currencyPlaque, true);
          this.drawMetaFlowLabel(overlay, "ArchetypeCoins", this.metaCoins + " \u94DC\u94B1", 315, 62, 92, 22, 12, new Color(80, 48, 26, 255), layout);
          this.drawRunArchetypeChoices(overlay);
        };
        _proto.showTitleOverlay = function showTitleOverlay() {
          var _this$latestLayout10,
            _this10 = this;
          this.gamePhase = "title";
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout10 = this.latestLayout) != null ? _this$latestLayout10 : resolveHulebuRuntimeLayout();
          this.setGameplayPresentationVisible(false);
          this.drawMetaFlowBackdrop(overlay, layout);
          this.drawMetaFlowLabel(overlay, "TitleName", "胡了卜", 195, 116, 210, 48, 32, HULEBU_META_FLOW_TITLE, layout);
          this.drawMetaFlowLabel(overlay, "TitleTagline", "把每一手，走成自己的路", 195, 156, 300, 24, 13, HULEBU_META_FLOW_BODY, layout);
          this.drawMetaFlowSurface(overlay, "TitleDivider", 195, 186, 72, 2, layout, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_SURFACE_STROKE, 0);
          this.drawMetaFlowSprite(overlay, "TitleMascot", HULEBU_V3_UI_SPRITES.mascot.happy, 122, 306, 104, 132, layout);
          this.drawMetaFlowTile(overlay, "TitleTile_Hu", "tile.wan.5", 207, 310, 76, 102, -4, layout);
          this.drawMetaFlowTile(overlay, "TitleTile_Red", "tile.honor.5", 265, 350, 50, 68, 9, layout);
          this.drawMetaFlowTile(overlay, "TitleTile_Tong", "tile.tong.1", 310, 302, 52, 70, 16, layout);
          var wechatLogin = this.drawMetaFlowActionButton(overlay, "TitleAccount", "微信登录", 195, 486, 280, 62, function () {
            return _this10.startPreviewAuth("wechat");
          }, layout, HULEBU_META_FLOW_PRIMARY, HULEBU_META_FLOW_PRIMARY, HULEBU_META_FLOW_PRIMARY_TEXT, 17);
          this.applyMetaFlowArt(wechatLogin, HULEBU_V3_UI_SPRITES.jadeTable.primaryButton, true);
          this.drawMetaFlowChildSprite(wechatLogin, "WechatIcon", HULEBU_V3_UI_SPRITES.t291.wechatIcon, -106, 0, 30, 30, layout);
          var guestLogin = this.drawMetaFlowActionButton(overlay, "TitleGuest", "游客试玩", 195, 558, 252, 52, function () {
            return _this10.startPreviewAuth("guest");
          }, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_BODY, 15);
          this.applyMetaFlowArt(guestLogin, HULEBU_V3_UI_SPRITES.jadeTable.secondaryButton, true);
          this.drawMetaFlowLabel(overlay, "TitleNoteText", "登录后同步云端进度，游玩记录不丢失", 195, 642, 314, 28, 11, HULEBU_META_FLOW_TITLE, layout);
        };
        _proto.startPreviewAuth = function startPreviewAuth(mode) {
          var _this11 = this;
          this.showMetaFlowNotice({
            title: mode === "wechat" ? "正在连接微信" : "正在进入游客试玩",
            body: mode === "wechat" ? "稍等片刻，完成后会同步你的旅程。" : "稍等片刻，会先为你建立本地档案。",
            confirmText: "继续",
            tone: "default"
          });
          void this.authAdapter.signIn(mode).then(function () {
            _this11.showLobbyOverlay();
          })["catch"](function () {
            _this11.showMetaFlowNotice({
              title: "连接失败",
              body: "现在无法连接云端，先使用本地档案继续。",
              confirmText: "继续使用本地档",
              tone: "warning"
            });
          });
        };
        _proto.showLobbyOverlay = function showLobbyOverlay() {
          var _this$latestLayout11,
            _this12 = this;
          this.hideTutorialGuide();
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout11 = this.latestLayout) != null ? _this$latestLayout11 : resolveHulebuRuntimeLayout();
          this.gamePhase = "lobby";
          this.setGameplayPresentationVisible(false);
          this.drawMetaFlowBackdrop(overlay, layout);
          this.drawMetaFlowLabel(overlay, "LobbyBrandText", "胡了卜", 195, 122, 150, 34, 22, HULEBU_META_FLOW_TITLE, layout);
          this.drawMetaFlowLabel(overlay, "LobbySubtitle", "今天的旅程从这里继续", 195, 152, 250, 22, 11, HULEBU_META_FLOW_MUTED, layout);
          this.drawMetaFlowSurface(overlay, "LobbyCurrency", 315, 62, 108, 42, layout);
          this.applyMetaFlowArt(this.ensureChild(overlay, "LobbyCurrency"), HULEBU_V3_UI_SPRITES.jadeTable.currencyPlaque, true);
          this.drawMetaFlowLabel(overlay, "LobbyCoins", this.metaCoins + " \u94DC\u94B1", 315, 62, 92, 22, 12, new Color(80, 48, 26, 255), layout);
          if (this.activeRunSnapshot) {
            var resume = this.drawMetaFlowActionButton(overlay, "LobbyMode_Resume", "继续本轮", 195, 174, 326, 78, function () {
              return _this12.resumeActiveRun();
            }, layout, HULEBU_META_FLOW_PRIMARY, HULEBU_META_FLOW_PRIMARY, HULEBU_META_FLOW_PRIMARY_TEXT, 17);
            this.applyMetaFlowArt(resume, HULEBU_V3_UI_SPRITES.jadeTable.primaryButton, true);
            this.drawMetaFlowChildLabel(resume, "ResumeMeta", this.runProfile.displayName + " \xB7 \u7B2C " + this.activeRunSnapshot.currentDisplayLevelOrder + " \u5173", 0, -22, 252, 18, 11, HULEBU_META_FLOW_PRIMARY_TEXT, layout);
          } else {
            this.drawMetaFlowLabel(overlay, "LobbyHeroTitle", "选择一条旅程", 195, 202, 260, 28, 17, HULEBU_META_FLOW_TITLE, layout);
            this.drawMetaFlowLabel(overlay, "LobbyHeroSubtitle", "主线、挑战、成长与收藏", 195, 228, 260, 20, 11, HULEBU_META_FLOW_MUTED, layout);
          }
          this.drawLobbyModeChoices(overlay);
          this.drawMetaFlowSurface(overlay, "LobbyBottomNav", 195, 798, 354, 52, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, 18);
          this.applyMetaFlowArt(this.ensureChild(overlay, "LobbyBottomNav"), HULEBU_V3_UI_SPRITES.jadeTable.bottomNav, true);
          var navItems = [{
            name: "LobbyNav_Home",
            label: "大厅",
            x: 66,
            handler: function handler() {
              return _this12.showLobbyOverlay();
            }
          }, {
            name: "LobbyNav_Modes",
            label: "模式",
            x: 152,
            handler: function handler() {
              return _this12.showModeSelectionOverlay();
            }
          }, {
            name: "LobbyNav_Collection",
            label: "图鉴",
            x: 238,
            handler: function handler() {
              return _this12.showCollectionOverlay();
            }
          }, {
            name: "LobbyNav_Growth",
            label: "成长",
            x: 324,
            handler: function handler() {
              return _this12.showMetaUpgradeOverlay();
            }
          }];
          navItems.forEach(function (item) {
            _this12.drawMetaFlowActionButton(overlay, item.name, item.label, item.x, 798, 72, 34, item.handler, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_BODY, 11);
          });
        };
        _proto.showModeSelectionOverlay = function showModeSelectionOverlay() {
          var _this$latestLayout12,
            _this13 = this;
          this.gamePhase = "modes";
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout12 = this.latestLayout) != null ? _this$latestLayout12 : resolveHulebuRuntimeLayout();
          this.setGameplayPresentationVisible(false);
          this.drawMetaFlowBackdrop(overlay, layout);
          this.drawMetaFlowLabel(overlay, "ModesTitleText", "选择模式", 195, 122, 180, 34, 22, HULEBU_META_FLOW_TITLE, layout);
          this.drawMetaFlowLabel(overlay, "ModesSubtitle", "想打哪一种，先从下面选", 195, 152, 250, 22, 11, HULEBU_META_FLOW_MUTED, layout);
          this.drawMetaFlowSurface(overlay, "ModesCurrency", 315, 62, 108, 42, layout);
          this.applyMetaFlowArt(this.ensureChild(overlay, "ModesCurrency"), HULEBU_V3_UI_SPRITES.jadeTable.currencyPlaque, true);
          this.drawMetaFlowLabel(overlay, "ModesCoins", this.metaCoins + " \u94DC\u94B1", 315, 62, 92, 22, 12, new Color(80, 48, 26, 255), layout);
          var modes = [{
            id: "main",
            title: "主线闯关",
            detail: "章节旅程 · 五章二十层",
            mark: "主",
            handler: function handler() {
              return _this13.showMainlineMapOverlay();
            },
            badge: this.getMainlineProgressText()
          }, {
            id: "endless",
            title: "无尽牌山",
            detail: "一层一层往上冲",
            mark: "尽",
            handler: function handler() {
              return _this13.startEndlessRun();
            },
            badge: this.getEndlessProgressText()
          }, {
            id: "daily",
            title: "每日牌局",
            detail: "今日固定牌山",
            mark: "日",
            handler: function handler() {
              return _this13.startDailyRun();
            },
            badge: this.getDailyProgressText()
          }, {
            id: "advanced",
            title: "高阶周目",
            detail: "东风南风西风北风",
            mark: "阶",
            handler: function handler() {
              return _this13.showAdvancedRunOverlay();
            },
            badge: this.getAdvancedProgressText()
          }];
          modes.forEach(function (mode, index) {
            var y = 220 + index * 108;
            var card = _this13.drawMetaFlowActionButton(overlay, "ModeCard_" + mode.id, "", 195, y, 340, 96, mode.handler, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_BODY);
            _this13.applyMetaFlowArt(card, HULEBU_V3_UI_SPRITES.jadeTable.cardPanel, true);
            var badge = _this13.drawMetaFlowChildSurface(card, "ModeMark", -132, 0, 48, 48, layout, index % 2 === 0 ? HULEBU_META_FLOW_SOFT_GREEN : HULEBU_META_FLOW_SOFT_CORAL, HULEBU_META_FLOW_SURFACE_STROKE, 14);
            _this13.drawMetaFlowChildLabel(badge, "ModeMarkText", mode.mark, 0, 0, 38, 36, 16, HULEBU_META_FLOW_TITLE, layout);
            _this13.drawMetaFlowChildLabel(card, "ModeTitle", mode.title, 18, 20, 188, 24, 15, HULEBU_META_FLOW_TITLE, layout);
            _this13.drawMetaFlowChildLabel(card, "ModeDetail", mode.detail, 18, -4, 188, 18, 10, HULEBU_META_FLOW_MUTED, layout);
            _this13.drawMetaFlowChildLabel(card, "ModeBadge", mode.badge, 18, -26, 188, 16, 9, HULEBU_META_FLOW_ACCENT, layout);
          });
          this.applyMetaFlowArt(this.drawMetaFlowActionButton(overlay, "ModesBack", "返回大厅", 195, 754, 168, 46, function () {
            return _this13.showLobbyOverlay();
          }, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_BODY, 14), HULEBU_V3_UI_SPRITES.jadeTable.secondaryButton, true);
        };
        _proto.showMainlineMapOverlay = function showMainlineMapOverlay() {
          var _this$latestLayout13,
            _this14 = this;
          this.gamePhase = "map";
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout13 = this.latestLayout) != null ? _this$latestLayout13 : resolveHulebuRuntimeLayout();
          this.setGameplayPresentationVisible(false);
          this.drawMetaFlowBackdrop(overlay, layout);
          this.drawMetaFlowSurface(overlay, "MapChapter", 195, 84, 292, 60, layout);
          this.drawMetaFlowLabel(overlay, "MapChapterText", "第一章 · 东风初试", 195, 84, 242, 24, 17, HULEBU_META_FLOW_TITLE, layout);
          this.drawMetaFlowSurface(overlay, "MapStars", 195, 132, 180, 34, layout, HULEBU_META_FLOW_SOFT_GREEN, HULEBU_META_FLOW_SOFT_GREEN, 14);
          this.drawMetaFlowLabel(overlay, "MapStarsText", "\u7AE0\u8282\u8FDB\u5EA6 " + Math.min(5, this.metaProgress.bestMainlineLevel) + "/5", 195, 132, 160, 20, 11, new Color(95, 62, 32, 255), layout);
          var points = [{
            x: 96,
            y: 236
          }, {
            x: 284,
            y: 322
          }, {
            x: 108,
            y: 408
          }, {
            x: 282,
            y: 496
          }, {
            x: 195,
            y: 594
          }];
          points.slice(0, -1).forEach(function (point, index) {
            var next = points[index + 1];
            var dx = next.x - point.x;
            var dy = next.y - point.y;
            var distance = Math.sqrt(dx * dx + dy * dy);
            var path = _this14.drawMetaFlowSprite(overlay, "MapPath_" + index, HULEBU_META_FLOW_UI.map.pathSegment, (point.x + next.x) / 2, (point.y + next.y) / 2, Math.max(110, distance), 34, layout);
            path.angle = -Math.atan2(dy, dx) * 180 / Math.PI;
          });
          points.forEach(function (point, index) {
            var unlocked = index === 0 || _this14.metaProgress.bestMainlineLevel >= index;
            var nodePath = index === 0 ? HULEBU_META_FLOW_UI.map.nodeCurrent : unlocked ? HULEBU_META_FLOW_UI.map.nodeNormal : HULEBU_META_FLOW_UI.map.nodeLocked;
            var node = _this14.drawMetaFlowButton(overlay, "MapNode_" + (index + 1), nodePath, "" + (index + 1), point.x, point.y, 72, 72, unlocked ? function () {
              return _this14.startMainlineRun();
            } : function () {
              return undefined;
            }, layout, false);
            _this14.drawMetaFlowChildLabel(node, "NodeNumber", "" + (index + 1), 0, -2, 56, 40, 19, unlocked ? new Color(92, 58, 40, 255) : new Color(140, 129, 111, 255), layout);
            if (index < 3) {
              _this14.drawMetaFlowChildSprite(node, "NodeStar", index < _this14.metaProgress.bestMainlineLevel ? HULEBU_META_FLOW_UI.map.starFilled : HULEBU_META_FLOW_UI.map.starEmpty, 0, -32, 18, 18, layout);
            }
          });
          this.drawMetaFlowLabel(overlay, "MapHint", "点击当前节点开始本局，通关后自动解锁下一层", 195, 688, 336, 26, 11, HULEBU_META_FLOW_BODY, layout);
          this.applyMetaFlowArt(this.drawMetaFlowActionButton(overlay, "MapBack", "返回大厅", 195, 754, 168, 46, function () {
            return _this14.showLobbyOverlay();
          }, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_BODY, 14), HULEBU_V3_UI_SPRITES.jadeTable.secondaryButton, true);
        };
        _proto.showMetaUpgradeOverlay = function showMetaUpgradeOverlay() {
          var _this$latestLayout14,
            _this15 = this;
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout14 = this.latestLayout) != null ? _this$latestLayout14 : resolveHulebuRuntimeLayout();
          this.gamePhase = "meta";
          this.drawMetaFlowBackdrop(overlay, layout);
          this.drawMetaFlowLabel(overlay, "MetaTitle", "局外成长", 195, 122, 180, 34, 22, HULEBU_META_FLOW_TITLE, layout);
          this.drawMetaFlowLabel(overlay, "MetaSubtitle", "\u94DC\u94B1 " + this.metaCoins + " \xB7 \u70B9\u51FB\u5347\u7EA7\uFF0C\u4E0B\u4E00\u5C40\u751F\u6548", 195, 152, 280, 22, 11, HULEBU_META_FLOW_MUTED, layout);
          this.drawMetaFlowSurface(overlay, "MetaCurrency", 315, 62, 108, 42, layout);
          this.applyMetaFlowArt(this.ensureChild(overlay, "MetaCurrency"), HULEBU_V3_UI_SPRITES.jadeTable.currencyPlaque, true);
          this.drawMetaFlowLabel(overlay, "MetaCoins", this.metaCoins + " \u94DC\u94B1", 315, 62, 92, 22, 12, new Color(80, 48, 26, 255), layout);
          this.drawMetaUpgradeChoices(overlay);
          this.applyMetaFlowArt(this.drawMetaFlowActionButton(overlay, "MetaUpgrade_Back", "返回大厅", 195, 754, 168, 46, function () {
            return _this15.returnToLobby();
          }, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_BODY, 14), HULEBU_V3_UI_SPRITES.jadeTable.secondaryButton, true);
        };
        _proto.showCollectionOverlay = function showCollectionOverlay() {
          var _this$latestLayout15,
            _this16 = this;
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout15 = this.latestLayout) != null ? _this$latestLayout15 : resolveHulebuRuntimeLayout();
          this.gamePhase = "collection";
          this.drawMetaFlowBackdrop(overlay, layout);
          this.drawMetaFlowLabel(overlay, "CollectionTitle", "成就图鉴", 195, 122, 180, 34, 22, HULEBU_META_FLOW_TITLE, layout);
          this.drawMetaFlowLabel(overlay, "CollectionSubtitle", "查看当前旅程、最近战绩和账号状态", 195, 152, 300, 22, 11, HULEBU_META_FLOW_MUTED, layout);
          this.drawMetaFlowSurface(overlay, "CollectionCurrency", 315, 62, 108, 42, layout);
          this.applyMetaFlowArt(this.ensureChild(overlay, "CollectionCurrency"), HULEBU_V3_UI_SPRITES.jadeTable.currencyPlaque, true);
          this.drawMetaFlowLabel(overlay, "CollectionCoins", this.metaCoins + " \u94DC\u94B1", 315, 62, 92, 22, 12, new Color(80, 48, 26, 255), layout);
          this.drawCollectionSummary(overlay);
          this.applyMetaFlowArt(this.drawMetaFlowActionButton(overlay, "Collection_Back", "返回大厅", 195, 754, 168, 46, function () {
            return _this16.returnToLobby();
          }, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_BODY, 14), HULEBU_V3_UI_SPRITES.jadeTable.secondaryButton, true);
        };
        _proto.showAdvancedRunOverlay = function showAdvancedRunOverlay() {
          var _this$latestLayout16,
            _this17 = this;
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout16 = this.latestLayout) != null ? _this$latestLayout16 : resolveHulebuRuntimeLayout();
          this.gamePhase = "advanced";
          this.setGameplayPresentationVisible(false);
          this.drawMetaFlowBackdrop(overlay, layout);
          this.drawMetaFlowLabel(overlay, "AdvancedTitle", "高阶周目", 195, 122, 180, 34, 22, HULEBU_META_FLOW_TITLE, layout);
          this.drawMetaFlowLabel(overlay, "AdvancedSubtitle", "选择风场后进入本局流派", 195, 152, 250, 22, 11, HULEBU_META_FLOW_MUTED, layout);
          this.drawMetaFlowSurface(overlay, "AdvancedCurrency", 315, 62, 108, 42, layout);
          this.applyMetaFlowArt(this.ensureChild(overlay, "AdvancedCurrency"), HULEBU_V3_UI_SPRITES.jadeTable.currencyPlaque, true);
          this.drawMetaFlowLabel(overlay, "AdvancedCoins", this.metaCoins + " \u94DC\u94B1", 315, 62, 92, 22, 12, new Color(80, 48, 26, 255), layout);
          this.drawAdvancedRunChoices(overlay);
          this.applyMetaFlowArt(this.drawMetaFlowActionButton(overlay, "AdvancedRun_Back", "返回模式", 195, 754, 168, 46, function () {
            return _this17.showModeSelectionOverlay();
          }, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_BODY, 14), HULEBU_V3_UI_SPRITES.jadeTable.secondaryButton, true);
        };
        _proto.showAdvancedAbilityOverlay = function showAdvancedAbilityOverlay() {
          var _this$latestLayout17,
            _this18 = this;
          this.gamePhase = "advancedAbility";
          this.persistActiveRun();
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout17 = this.latestLayout) != null ? _this$latestLayout17 : resolveHulebuRuntimeLayout();
          this.gamePhase = "advancedAbility";
          this.setGameplayPresentationVisible(false);
          this.drawMetaFlowBackdrop(overlay, layout);
          this.drawMetaFlowLabel(overlay, "AdvancedAbilityTitle", "高阶能力", 195, 122, 180, 34, 22, HULEBU_META_FLOW_TITLE, layout);
          this.drawMetaFlowLabel(overlay, "AdvancedAbilitySubtitle", "选择一项承压能力", 195, 152, 250, 22, 11, HULEBU_META_FLOW_MUTED, layout);
          this.drawMetaFlowSurface(overlay, "AdvancedAbilityCurrency", 315, 62, 108, 42, layout);
          this.applyMetaFlowArt(this.ensureChild(overlay, "AdvancedAbilityCurrency"), HULEBU_V3_UI_SPRITES.jadeTable.currencyPlaque, true);
          this.drawMetaFlowLabel(overlay, "AdvancedAbilityCoins", this.metaCoins + " \u94DC\u94B1", 315, 62, 92, 22, 12, new Color(80, 48, 26, 255), layout);
          this.drawAdvancedAbilityChoices(overlay);
          this.applyMetaFlowArt(this.drawMetaFlowActionButton(overlay, "AdvancedAbility_Back", "返回风场", 195, 754, 168, 46, function () {
            return _this18.showAdvancedRunOverlay();
          }, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_BODY, 14), HULEBU_V3_UI_SPRITES.jadeTable.secondaryButton, true);
        };
        _proto.showRunCompleteOverlay = function showRunCompleteOverlay() {
          var _this$latestLayout18,
            _this19 = this;
          var isNewSettlement = this.runStateMachine.phase !== "settlement";
          if (isNewSettlement) {
            if (this.runStateMachine.phase !== "encounterCleared") {
              console.warn("[Hulebu] cannot settle run from " + this.runStateMachine.phase);
              return;
            }
            if (this.runtimeState) {
              this.detachRuntimeState();
            }
            this.requireRunTransition("settlement");
          }
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout18 = this.latestLayout) != null ? _this$latestLayout18 : resolveHulebuRuntimeLayout();
          this.gamePhase = "cleared";
          this.drawMetaFlowBackdrop(overlay, layout);
          this.drawMetaFlowSprite(overlay, "ResultSeal", HULEBU_META_FLOW_UI.result.victorySeal, 195, 226, 124, 124, layout);
          this.drawMetaFlowSprite(overlay, "ResultTitle", HULEBU_META_FLOW_UI.result.victoryTitle, 195, 332, 316, 86, layout, true);
          this.drawMetaFlowLabel(overlay, "ResultTitleText", this.runProfile.displayName + "\u901A\u5173", 195, 332, 276, 34, 21, new Color(255, 239, 194, 255), layout);
          this.drawMetaFlowSprite(overlay, "ResultStats", HULEBU_META_FLOW_UI.result.statPlaque, 195, 430, 272, 84, layout);
          this.drawMetaFlowLabel(overlay, "ResultCoins", "\u94DC\u94B1 +" + HULEBU_RUN_COMPLETE_META_COIN_REWARD + "    \u5956\u52B1 " + this.runRewards.pickedRewards.length, 195, 430, 236, 28, 14, new Color(91, 57, 30, 255), layout);
          this.drawMetaFlowSprite(overlay, "ResultRibbon", HULEBU_META_FLOW_UI.result.unlockRibbon, 195, 524, 286, 54, layout, true);
          this.drawMetaFlowLabel(overlay, "ResultRibbonText", "局外成长资源已经结算", 195, 524, 244, 24, 12, new Color(255, 238, 190, 255), layout);
          this.drawMetaFlowButton(overlay, "ContinueButton", HULEBU_META_FLOW_UI.result.primaryButton, "回到大厅", 195, 620, 188, 54, function () {
            return _this19.returnToLobby();
          }, layout, true);
          if (!isNewSettlement) {
            this.clearActiveRun();
            return;
          }
          if (!this.commitActiveRun()) {
            return;
          }
          this.awardMetaCoinsForRun();
          this.persistLastSettlement();
          this.persistMetaProgress();
          this.persistAchievements(this.buildAchievementUnlocks());
          this.clearActiveRun();
        };
        _proto.restartRun = function restartRun() {
          this.startRunWithProfile(this.runProfile);
        };
        _proto.drawRewardChoices = function drawRewardChoices(overlay) {
          var _this20 = this;
          var choices = this.gameCoordinator.snapshot().context.rewardCandidateIds;
          var startX = -REWARD_CHOICE_CARD_GAP;
          choices.forEach(function (rewardId, index) {
            var _HULEBU_REWARD_LABELS;
            var rewardName = (_HULEBU_REWARD_LABELS = HULEBU_REWARD_LABELS[rewardId]) != null ? _HULEBU_REWARD_LABELS : rewardId;
            var button = _this20.createOverlayButton(overlay, "RewardChoice_" + index, rewardName, startX + index * REWARD_CHOICE_CARD_GAP, -36, function () {
              return _this20.pickReward(rewardId);
            }, REWARD_CHOICE_CARD_WIDTH, REWARD_CHOICE_CARD_HEIGHT, _this20.getRewardDetailText(rewardId));
            _this20.applyRewardCardSprite(button, rewardId);
          });
        };
        _proto.getCurrentRewardChoices = function getCurrentRewardChoices() {
          var _this$runtimeState2;
          var levelConfig = (_this$runtimeState2 = this.runtimeState) == null ? void 0 : _this$runtimeState2.getLevelConfig();
          if (!levelConfig) {
            return [];
          }
          return getHulebuRewardChoicesForRun(this.runProfile, levelConfig);
        };
        _proto.drawEventChoices = function drawEventChoices(overlay) {
          var _this21 = this;
          var choices = this.gameCoordinator.snapshot().context.eventOptionIds;
          var startX = -102;
          choices.forEach(function (eventId, index) {
            var _HULEBU_SPECIAL_EVENT;
            var eventConfig = getHulebuSpecialEventConfig(eventId);
            if (!eventConfig) {
              return;
            }
            var eventName = (_HULEBU_SPECIAL_EVENT = HULEBU_SPECIAL_EVENT_LABELS[eventConfig.id]) != null ? _HULEBU_SPECIAL_EVENT : eventConfig.name;
            var eventMeta = _this21.formatSpecialEventMeta(eventConfig.rarity, eventConfig.dangerLevel, eventConfig.tags);
            _this21.createOverlayButton(overlay, "EventChoice_" + index, eventName, startX + index * 102, -34, function () {
              return _this21.pickSpecialEvent(eventConfig.id);
            }, 92, 102, eventConfig.subtitle + "\n" + eventMeta);
          });
        };
        _proto.formatSpecialEventMeta = function formatSpecialEventMeta(rarity, dangerLevel, tags) {
          var _HULEBU_SPECIAL_EVENT2, _HULEBU_SPECIAL_EVENT3;
          var rarityText = (_HULEBU_SPECIAL_EVENT2 = HULEBU_SPECIAL_EVENT_RARITY_LABELS[rarity]) != null ? _HULEBU_SPECIAL_EVENT2 : "普通";
          var dangerText = (_HULEBU_SPECIAL_EVENT3 = HULEBU_SPECIAL_EVENT_DANGER_LABELS[dangerLevel]) != null ? _HULEBU_SPECIAL_EVENT3 : "无压";
          var tagText = tags.slice(0, 2).join("/");
          return tagText ? rarityText + " \xB7 " + dangerText + "\n" + tagText : rarityText + " \xB7 " + dangerText;
        };
        _proto.drawRunArchetypeChoices = function drawRunArchetypeChoices(overlay) {
          var _this$latestLayout19,
            _this22 = this;
          var layout = (_this$latestLayout19 = this.latestLayout) != null ? _this$latestLayout19 : resolveHulebuRuntimeLayout();
          HULEBU_RUN_ARCHETYPES.forEach(function (archetype, index) {
            var y = 220 + index * 92;
            var card = _this22.drawMetaFlowActionButton(overlay, "RunArchetypeChoice_" + archetype.id, "", 195, y, 340, 84, function () {
              return _this22.pickRunArchetype(archetype.id);
            }, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_BODY);
            _this22.applyMetaFlowArt(card, HULEBU_V3_UI_SPRITES.jadeTable.cardPanel, true);
            var badge = _this22.drawMetaFlowChildSurface(card, "ArchetypeMark", -132, 0, 46, 46, layout, index % 2 === 0 ? HULEBU_META_FLOW_SOFT_GREEN : HULEBU_META_FLOW_SOFT_CORAL, HULEBU_META_FLOW_SURFACE_STROKE, 14);
            _this22.drawMetaFlowChildLabel(badge, "ArchetypeMarkText", archetype.name.charAt(0), 0, 0, 36, 34, 15, HULEBU_META_FLOW_TITLE, layout);
            _this22.drawMetaFlowChildLabel(card, "ArchetypeTitle", archetype.name, 18, 12, 188, 22, 14, HULEBU_META_FLOW_TITLE, layout);
            _this22.drawMetaFlowChildLabel(card, "ArchetypeBadge", archetype.subtitle, 18, -16, 196, 18, 10, HULEBU_META_FLOW_ACCENT, layout);
          });
        };
        _proto.drawLobbyModeChoices = function drawLobbyModeChoices(overlay) {
          var _this$latestLayout20,
            _this23 = this;
          var layout = (_this$latestLayout20 = this.latestLayout) != null ? _this$latestLayout20 : resolveHulebuRuntimeLayout();
          var entries = [{
            name: "LobbyMode_Mainline",
            mark: "主",
            label: "主线闯关",
            detail: this.getMainlineProgressText(),
            y: 292,
            fill: HULEBU_META_FLOW_SOFT_GREEN,
            handler: function handler() {
              return _this23.showMainlineMapOverlay();
            }
          }, {
            name: "LobbyMode_AllModes",
            mark: "模",
            label: "各种模式",
            detail: "无尽 · 每日 · 高阶",
            y: 388,
            fill: HULEBU_META_FLOW_SOFT_CORAL,
            handler: function handler() {
              return _this23.showModeSelectionOverlay();
            }
          }, {
            name: "LobbyMode_Collection",
            mark: "鉴",
            label: "成就图鉴",
            detail: "查看进度与记录",
            y: 484,
            fill: HULEBU_META_FLOW_SOFT_CORAL,
            handler: function handler() {
              return _this23.showCollectionOverlay();
            }
          }, {
            name: "LobbyMode_Upgrade",
            mark: "长",
            label: "局外成长",
            detail: "升级永久能力",
            y: 580,
            fill: HULEBU_META_FLOW_SOFT_GREEN,
            handler: function handler() {
              return _this23.showMetaUpgradeOverlay();
            }
          }];
          entries.forEach(function (entry) {
            var button = _this23.drawMetaFlowActionButton(overlay, entry.name, "", 195, entry.y, 340, 82, entry.handler, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_BODY);
            _this23.applyMetaFlowArt(button, HULEBU_V3_UI_SPRITES.jadeTable.cardPanel, true);
            var badge = _this23.drawMetaFlowChildSurface(button, "EntryMark", -132, 0, 46, 46, layout, entry.fill, entry.fill, 14);
            _this23.drawMetaFlowChildLabel(badge, "EntryMarkText", entry.mark, 0, 0, 36, 34, 16, HULEBU_META_FLOW_TITLE, layout);
            _this23.drawMetaFlowChildLabel(button, "Label", entry.label, 6, 14, 196, 24, 15, HULEBU_META_FLOW_TITLE, layout);
            _this23.drawMetaFlowChildLabel(button, "Detail", entry.detail, 6, -16, 196, 20, 10, HULEBU_META_FLOW_MUTED, layout);
          });
          var tutorial = this.drawMetaFlowActionButton(overlay, "LobbyMode_Tutorial", "重玩新手", 195, 690, 168, 42, function () {
            return _this23.startTutorialReplay();
          }, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_ACCENT, 13);
          this.applyMetaFlowArt(tutorial, HULEBU_V3_UI_SPRITES.jadeTable.secondaryButton, true);
        };
        _proto.drawAdvancedRunChoices = function drawAdvancedRunChoices(overlay) {
          var _this$latestLayout21,
            _this24 = this;
          var layout = (_this$latestLayout21 = this.latestLayout) != null ? _this$latestLayout21 : resolveHulebuRuntimeLayout();
          var fields = [{
            id: "east",
            title: "东风场",
            mark: "东"
          }, {
            id: "south",
            title: "南风场",
            mark: "南"
          }, {
            id: "west",
            title: "西风场",
            mark: "西"
          }, {
            id: "north",
            title: "北风场",
            mark: "北"
          }];
          fields.forEach(function (field, index) {
            var _pressure$name, _pressure$subtitle;
            var pressure = getHulebuAdvancedRunPressureConfig(createHulebuAdvancedRunProfile(field.id));
            var y = 220 + index * 108;
            var card = _this24.drawMetaFlowActionButton(overlay, "AdvancedRun_" + field.id, "", 195, y, 340, 96, function () {
              return _this24.startAdvancedRun(field.id);
            }, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_BODY);
            _this24.applyMetaFlowArt(card, HULEBU_V3_UI_SPRITES.jadeTable.cardPanel, true);
            var badge = _this24.drawMetaFlowChildSurface(card, "FieldMark", -132, 0, 48, 48, layout, index % 2 === 0 ? HULEBU_META_FLOW_SOFT_GREEN : HULEBU_META_FLOW_SOFT_CORAL, HULEBU_META_FLOW_SURFACE_STROKE, 14);
            _this24.drawMetaFlowChildLabel(badge, "FieldMarkText", field.mark, 0, 0, 38, 36, 16, HULEBU_META_FLOW_TITLE, layout);
            _this24.drawMetaFlowChildLabel(card, "FieldTitle", field.title, 18, 20, 188, 24, 15, HULEBU_META_FLOW_TITLE, layout);
            _this24.drawMetaFlowChildLabel(card, "FieldDetail", (_pressure$name = pressure == null ? void 0 : pressure.name) != null ? _pressure$name : "", 18, -2, 188, 18, 10, HULEBU_META_FLOW_MUTED, layout);
            _this24.drawMetaFlowChildLabel(card, "FieldBadge", (_pressure$subtitle = pressure == null ? void 0 : pressure.subtitle) != null ? _pressure$subtitle : "", 18, -24, 188, 18, 10, HULEBU_META_FLOW_ACCENT, layout);
          });
        };
        _proto.drawAdvancedAbilityChoices = function drawAdvancedAbilityChoices(overlay) {
          var _this$pendingRunProfi2,
            _this$latestLayout22,
            _this25 = this;
          var profile = (_this$pendingRunProfi2 = this.pendingRunProfile) != null ? _this$pendingRunProfi2 : this.runProfile;
          var choices = getHulebuAdvancedAbilityChoices(profile);
          var layout = (_this$latestLayout22 = this.latestLayout) != null ? _this$latestLayout22 : resolveHulebuRuntimeLayout();
          choices.forEach(function (ability, index) {
            var y = 228 + index * 108;
            var card = _this25.drawMetaFlowActionButton(overlay, "AdvancedAbility_" + ability.id, "", 195, y, 340, 100, function () {
              return _this25.pickAdvancedAbility(ability.id);
            }, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_BODY);
            _this25.applyMetaFlowArt(card, HULEBU_V3_UI_SPRITES.jadeTable.cardPanel, true);
            var badge = _this25.drawMetaFlowChildSurface(card, "AbilityMark", -132, 0, 48, 48, layout, index % 2 === 0 ? HULEBU_META_FLOW_SOFT_GREEN : HULEBU_META_FLOW_SOFT_CORAL, HULEBU_META_FLOW_SURFACE_STROKE, 14);
            _this25.drawMetaFlowChildLabel(badge, "AbilityMarkText", ability.name.charAt(0), 0, 0, 38, 36, 16, HULEBU_META_FLOW_TITLE, layout);
            _this25.drawMetaFlowChildLabel(card, "AbilityTitle", ability.name, 18, 14, 188, 24, 15, HULEBU_META_FLOW_TITLE, layout);
            _this25.drawMetaFlowChildLabel(card, "AbilityBadge", ability.subtitle, 18, -16, 196, 18, 10, HULEBU_META_FLOW_ACCENT, layout);
          });
        };
        _proto.drawMetaUpgradeChoices = function drawMetaUpgradeChoices(overlay) {
          var _this26 = this;
          HULEBU_META_UPGRADE_OPTIONS.forEach(function (option, index) {
            var _this26$latestLayout;
            var value = _this26.getMetaUpgradeValue(option.axis);
            var priceText = _this26.getMetaUpgradeCost(option.axis) === null ? "满级" : _this26.getMetaUpgradeCost(option.axis) + "\u94DC";
            var layout = (_this26$latestLayout = _this26.latestLayout) != null ? _this26$latestLayout : resolveHulebuRuntimeLayout();
            var button = _this26.drawMetaFlowActionButton(overlay, "MetaUpgrade_" + option.axis, "", 195, 210 + index * 76, 340, 64, function () {
              return _this26.upgradeMetaAxis(option.axis);
            }, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_TITLE, 14);
            _this26.applyMetaFlowArt(button, HULEBU_V3_UI_SPRITES.jadeTable.cardPanel, true);
            _this26.drawMetaFlowChildLabel(button, "UpgradeTitle", option.label + " Lv" + value, -54, 10, 172, 22, 14, HULEBU_META_FLOW_TITLE, layout);
            _this26.drawMetaFlowChildLabel(button, "UpgradeDetail", _this26.getMetaUpgradeDetailText(option.axis, priceText), -54, -14, 172, 18, 10, HULEBU_META_FLOW_MUTED, layout);
            _this26.drawMetaFlowChildLabel(button, "UpgradePrice", priceText, 116, 0, 70, 22, 11, HULEBU_META_FLOW_ACCENT, layout);
          });
        };
        _proto.getRewardDetailText = function getRewardDetailText(rewardId) {
          var _details$rewardId;
          var details = {
            first_protect_shield: "首败保一手",
            reserve_plus_1: "备用槽 +1",
            shield_plus_1: "护符 +1",
            undo_plus_1: "撤回 +1",
            vision_plus_1: "看山 +1",
            gang_score_plus_25: "杠分 +25",
            chi_score_plus_8: "吃分 +8",
            coin_plus_20: "开局铜钱 +20",
            peng_score_plus_10: "碰分 +10",
            shuffle_plus_1: "洗牌 +1",
            advanced_east_probe: "看山 +1 / 吃分加成",
            advanced_east_flow: "胡分加成 / 顺手摸牌",
            advanced_south_river_guard: "打牌 +1 / 留手稳河",
            advanced_south_stable_table: "备用槽 +1 / 碰分加成",
            advanced_west_trial_audit: "撤回 +1 / 试锋读账",
            advanced_west_tail_gate: "护符 +1 / 尾门收口",
            advanced_north_kong_tide: "洗牌 +1 / 杠潮爆发",
            advanced_north_stable_life: "护符 +1 / 稳压续命"
          };
          return (_details$rewardId = details[rewardId]) != null ? _details$rewardId : "本局即时生效";
        };
        _proto.getMetaUpgradeDetailText = function getMetaUpgradeDetailText(axis, priceText) {
          var labels = {
            reserveBonus: "暗格容错",
            shieldBonus: "满槽护符",
            toolBonus: "初始工具",
            riverBonus: "牌河上限",
            startingCoins: "开局铜钱",
            visionBonus: "看山预置"
          };
          return labels[axis] + " \xB7 " + priceText;
        };
        _proto.drawCollectionSummary = function drawCollectionSummary(overlay) {
          var _this$latestLayout23,
            _this27 = this;
          var currentRunText = this.activeRunSnapshot ? this.formatActiveRunSummary(this.activeRunSnapshot) : "当前无进行中本轮";
          var lastRunText = this.lastSettlementSnapshot ? this.formatLastSettlementSummary(this.lastSettlementSnapshot) : "最近一轮暂无记录";
          var growthText = this.formatMetaUpgradeSummary();
          var unlockedCount = Object.keys(this.achievements).length;
          var nextAchievement = this.getNextLockedAchievement();
          var layout = (_this$latestLayout23 = this.latestLayout) != null ? _this$latestLayout23 : resolveHulebuRuntimeLayout();
          var cards = [{
            name: "CollectionSurface",
            title: "本轮与最近",
            detail: "\u672C\u8F6E\uFF1A" + currentRunText + "\n\u6700\u8FD1\uFF1A" + lastRunText,
            y: 220,
            height: 84
          }, {
            name: "CollectionGrowth",
            title: "永久成长",
            detail: growthText,
            y: 314,
            height: 70
          }, {
            name: "CollectionModes",
            title: "模式进度",
            detail: "\u4E3B\u7EBF " + this.getMainlineProgressText() + "\n\u65E0\u5C3D " + this.getEndlessProgressText() + "\n\u6BCF\u65E5 " + (this.metaProgress.dailyStreak > 0 ? "\u8FDE\u7EED " + this.metaProgress.dailyStreak + " \u5929" : "尚未参与") + "\n\u9AD8\u9636 " + this.getAdvancedProgressText(),
            y: 404,
            height: 104,
            titleY: 28,
            detailY: -15,
            detailHeight: 62,
            detailFontSize: 8
          }, {
            name: "CollectionAchievements",
            title: "\u56FE\u9274 " + unlockedCount + "/" + HULEBU_ACHIEVEMENTS.length,
            detail: nextAchievement ? "\u4E0B\u4E00\u9879\uFF1A" + nextAchievement.title + " \xB7 " + nextAchievement.hint : "首批图鉴已齐",
            y: 514,
            height: 84
          }, {
            name: "CollectionAccount",
            title: "账号与同步",
            detail: this.getAccountSyncStatusText(),
            y: 606,
            height: 70
          }];
          cards.forEach(function (card) {
            var _card$titleY, _card$detailY, _card$detailHeight, _card$detailFontSize;
            var surface = _this27.drawMetaFlowSurface(overlay, card.name, 195, card.y, 340, card.height, layout);
            _this27.applyMetaFlowArt(surface, HULEBU_V3_UI_SPRITES.jadeTable.cardPanel, true);
            _this27.drawMetaFlowChildLabel(surface, "CardTitle", card.title, -56, (_card$titleY = card.titleY) != null ? _card$titleY : 14, 182, 22, 13, HULEBU_META_FLOW_TITLE, layout);
            _this27.drawMetaFlowChildLabel(surface, "CardDetail", card.detail, -20, (_card$detailY = card.detailY) != null ? _card$detailY : -14, 254, (_card$detailHeight = card.detailHeight) != null ? _card$detailHeight : Math.max(20, card.height - 32), (_card$detailFontSize = card.detailFontSize) != null ? _card$detailFontSize : 9, HULEBU_META_FLOW_MUTED, layout);
          });
        };
        _proto.upgradeMetaAxis = function upgradeMetaAxis(axis) {
          var _option$step, _this$applyMetaUpgrad;
          var option = HULEBU_META_UPGRADE_OPTIONS.find(function (upgradeOption) {
            return upgradeOption.axis === axis;
          });
          var step = (_option$step = option == null ? void 0 : option.step) != null ? _option$step : 1;
          var cost = this.getMetaUpgradeCost(axis);
          if (cost === null || this.metaCoins < cost) {
            this.showMetaUpgradeOverlay();
            return;
          }
          this.metaCoins -= cost;
          this.applyMetaUpgrades((_this$applyMetaUpgrad = {}, _this$applyMetaUpgrad[axis] = this.getMetaUpgradeValue(axis) + step, _this$applyMetaUpgrad));
          this.persistAchievements({
            "upgrade-first-buy": this.createAchievementTimestamp()
          });
          this.showMetaUpgradeOverlay();
        };
        _proto.getMetaUpgradeValue = function getMetaUpgradeValue(axis) {
          return this.metaUpgrades[axis];
        };
        _proto.getMetaUpgradeCost = function getMetaUpgradeCost(axis) {
          var _option$step2, _HULEBU_META_UPGRADE_;
          var value = this.getMetaUpgradeValue(axis);
          var option = HULEBU_META_UPGRADE_OPTIONS.find(function (upgradeOption) {
            return upgradeOption.axis === axis;
          });
          var step = (_option$step2 = option == null ? void 0 : option.step) != null ? _option$step2 : 1;
          var level = Math.floor(value / step);
          if (level >= HULEBU_META_UPGRADE_MAX_LEVELS[axis]) {
            return null;
          }
          return (_HULEBU_META_UPGRADE_ = HULEBU_META_UPGRADE_COSTS[axis][level]) != null ? _HULEBU_META_UPGRADE_ : null;
        };
        _proto.awardMetaCoinsForRun = function awardMetaCoinsForRun() {
          this.metaCoins += HULEBU_RUN_COMPLETE_META_COIN_REWARD;
          this.persistMetaProfile();
        };
        _proto.startRunWithProfile = function startRunWithProfile(profile) {
          this.tutorialReplayMode = false;
          this.detachRuntimeState();
          this.runStateMachine = new RunStateMachine("bossIntro");
          this.gameCoordinator = new GameCoordinator(this.runStateMachine);
          this.pendingRunProfile = profile;
          this.selectedAdvancedAbility = null;
          if (profile.mode === "advanced" && getHulebuAdvancedAbilityChoices(profile).length > 0) {
            this.gamePhase = "advancedAbility";
            this.showAdvancedAbilityOverlay();
            return;
          }
          this.gamePhase = "archetype";
          this.showRunArchetypeOverlay();
        };
        _proto.completeRunArchetypeSelection = function completeRunArchetypeSelection(archetypeId) {
          var _this$pendingRunProfi3;
          var profile = (_this$pendingRunProfi3 = this.pendingRunProfile) != null ? _this$pendingRunProfi3 : this.runProfile;
          this.selectRunArchetype(archetypeId);
          this.runProfile = profile;
          this.runRewards = createHulebuRunRewardState();
          this.applySelectedAdvancedAbilityRewards();
          this.levelEventModifiers = createHulebuLevelModifierState();
          this.eventSeenLevelOrders.clear();
          this.pendingRunProfile = null;
          this.startNextLevel(profile.startOrder);
        };
        _proto.startTutorialReplay = function startTutorialReplay() {
          this.tutorialReplayMode = true;
          this.detachRuntimeState();
          this.runStateMachine = new RunStateMachine("bossIntro");
          this.gameCoordinator = new GameCoordinator(this.runStateMachine);
          this.runProfile = HULEBU_MAINLINE_RUN_PROFILE;
          this.pendingRunProfile = null;
          this.selectedAdvancedAbility = null;
          this.runRewards = createHulebuRunRewardState();
          this.levelEventModifiers = createHulebuLevelModifierState();
          this.eventSeenLevelOrders.clear();
          this.runArchetype = createHulebuRunArchetypeState("peng");
          this.startLevel(1);
        };
        _proto.resumeRuntimeSnapshot = function resumeRuntimeSnapshot(snapshot) {
          var _this$latestLayout24;
          if (!snapshot.runtimeSnapshot) {
            this.startLevel(snapshot.currentDisplayLevelOrder);
            return;
          }
          var layout = (_this$latestLayout24 = this.latestLayout) != null ? _this$latestLayout24 : resolveHulebuRuntimeLayout();
          var levelIndex = getHulebuLevelIndexForRunOrder(snapshot.runProfile, snapshot.currentDisplayLevelOrder);
          var boundedLevelIndex = Math.min(Math.max(0, levelIndex), this.contentRepository.getLevelCount() - 1);
          var levelConfig = this.contentRepository.createRuntimeLevel(boundedLevelIndex, snapshot.runProfile, snapshot.currentDisplayLevelOrder);
          var levelModifiers = mergeHulebuLevelModifierStates(this.createAdvancedRunLevelModifiers(), this.levelEventModifiers);
          var runtimeState = HulebuRuntimeState.fromSnapshot(levelConfig, snapshot.runtimeSnapshot, snapshot.runRewards, levelModifiers, snapshot.metaUpgrades, this.runArchetype);
          this.restoreCoordinatorState(snapshot.coordinatorSnapshot, runtimeState);
          this.currentLevelIndex = boundedLevelIndex;
          this.currentDisplayLevelOrder = snapshot.currentDisplayLevelOrder;
          this.gamePhase = "playing";
          this.pendingRewardLevelIndex = null;
          this.pendingEventLevelIndex = null;
          this.levelEventModifiers = createHulebuLevelModifierState();
          this.ensureVisualShell(layout, runtimeState.getLevelOrder());
          this.applySceneModel(runtimeState.toSceneModel(layout));
          this.restorePendingComboChoiceOverlay(snapshot.coordinatorSnapshot.context.pendingCombo);
        };
        _proto.resumeClearedPhase = function resumeClearedPhase(snapshot) {
          this.resumeRuntimeSnapshot(_extends({}, snapshot, {
            resumablePhase: "playing"
          }));
          this.gamePhase = "cleared";
          this.showClearOverlay();
        };
        _proto.resumeRewardPhase = function resumeRewardPhase(snapshot) {
          this.currentDisplayLevelOrder = snapshot.currentDisplayLevelOrder;
          this.currentLevelIndex = Math.min(Math.max(0, getHulebuLevelIndexForRunOrder(snapshot.runProfile, snapshot.currentDisplayLevelOrder)), this.contentRepository.getLevelCount() - 1);
          this.restoreCoordinatorState(snapshot.coordinatorSnapshot, null);
          this.pendingRewardLevelIndex = snapshot.coordinatorSnapshot.context.targetLevelOrder;
          this.pendingEventLevelIndex = null;
          this.gamePhase = "reward";
          this.renderRewardOverlay();
        };
        _proto.resumeEventPhase = function resumeEventPhase(snapshot) {
          this.currentDisplayLevelOrder = snapshot.currentDisplayLevelOrder;
          this.currentLevelIndex = Math.min(Math.max(0, getHulebuLevelIndexForRunOrder(snapshot.runProfile, snapshot.currentDisplayLevelOrder)), this.contentRepository.getLevelCount() - 1);
          this.restoreCoordinatorState(snapshot.coordinatorSnapshot, null);
          this.pendingEventLevelIndex = snapshot.coordinatorSnapshot.context.targetLevelOrder;
          this.pendingRewardLevelIndex = null;
          this.gamePhase = "event";
          this.renderEventOverlay();
        };
        _proto.resumeAdvancedAbilityPhase = function resumeAdvancedAbilityPhase(snapshot) {
          this.currentDisplayLevelOrder = snapshot.currentDisplayLevelOrder;
          this.pendingRunProfile = snapshot.pendingRunProfile ? _extends({}, snapshot.pendingRunProfile) : _extends({}, snapshot.runProfile);
          this.restoreCoordinatorState(snapshot.coordinatorSnapshot, null);
          this.gamePhase = "advancedAbility";
          this.showAdvancedAbilityOverlay();
        };
        _proto.resumeArchetypePhase = function resumeArchetypePhase(snapshot) {
          this.currentDisplayLevelOrder = snapshot.currentDisplayLevelOrder;
          this.pendingRunProfile = snapshot.pendingRunProfile ? _extends({}, snapshot.pendingRunProfile) : _extends({}, snapshot.runProfile);
          this.restoreCoordinatorState(snapshot.coordinatorSnapshot, null);
          this.gamePhase = "archetype";
          this.showRunArchetypeOverlay();
        };
        _proto.resumeSettlementPhase = function resumeSettlementPhase(snapshot) {
          this.currentDisplayLevelOrder = snapshot.currentDisplayLevelOrder;
          this.pendingRunProfile = null;
          this.restoreCoordinatorState(snapshot.coordinatorSnapshot, null);
          this.gamePhase = "cleared";
          this.showRunCompleteOverlay();
        };
        _proto.persistActiveRun = function persistActiveRun() {
          this.commitActiveRun();
        };
        _proto.commitActiveRun = function commitActiveRun() {
          var _this$selectedAdvance5, _this$selectedAdvance6, _this$runtimeState$ex, _this$runtimeState3, _this$activeRunSnapsh2, _this$activeRunSnapsh3;
          if (this.tutorialReplayMode) {
            return true;
          }
          if (this.activeRunStorageBlocked) {
            console.warn("[Hulebu] active run storage is blocked; refusing to overwrite unreadable primary bytes");
            return false;
          }
          var coordinatorSnapshot = this.gameCoordinator.snapshot();
          if (this.runProfile.mode === "mainline" && !this.runtimeState && !this.pendingRunProfile && this.currentDisplayLevelOrder <= 1 && coordinatorSnapshot.phase === "bossIntro") {
            return false;
          }
          var pendingRunProfile = this.pendingRunProfile ? _extends({}, this.pendingRunProfile) : null;
          var snapshot = {
            boardRevision: HULEBU_BOARD_REVISION,
            runProfile: _extends({}, pendingRunProfile != null ? pendingRunProfile : this.runProfile),
            pendingRunProfile: pendingRunProfile,
            currentDisplayLevelOrder: this.currentDisplayLevelOrder,
            resumablePhase: this.getResumableRunPhase(),
            updatedAt: new Date().toISOString(),
            runRewards: cloneRunRewardState(this.runRewards),
            metaUpgrades: cloneMetaUpgradeState(this.metaUpgrades),
            metaCoins: this.metaCoins,
            runArchetypeId: this.runArchetype.archetypeId,
            selectedAdvancedAbilityId: (_this$selectedAdvance5 = (_this$selectedAdvance6 = this.selectedAdvancedAbility) == null ? void 0 : _this$selectedAdvance6.id) != null ? _this$selectedAdvance5 : null,
            eventSeenLevelOrders: Array.from(this.eventSeenLevelOrders),
            runtimeSnapshot: (_this$runtimeState$ex = (_this$runtimeState3 = this.runtimeState) == null ? void 0 : _this$runtimeState3.exportSnapshot()) != null ? _this$runtimeState$ex : coordinatorSnapshot.phase === "rewardChoice" || coordinatorSnapshot.phase === "eventChoice" || coordinatorSnapshot.phase === "settlement" ? (_this$activeRunSnapsh2 = (_this$activeRunSnapsh3 = this.activeRunSnapshot) == null ? void 0 : _this$activeRunSnapsh3.runtimeSnapshot) != null ? _this$activeRunSnapsh2 : null : null,
            coordinatorSnapshot: coordinatorSnapshot
          };
          var saveResult = this.activeRunSaveService.save(snapshot);
          if (saveResult.status !== "committed") {
            console.warn("[Hulebu] active run save failed", saveResult);
            return false;
          }
          this.activeRunStorageBlocked = false;
          this.activeRunSnapshot = snapshot;
          this.queueAccountProgressPush();
          return true;
        };
        _proto.getResumableRunPhase = function getResumableRunPhase() {
          if (this.runStateMachine.phase === "settlement") {
            return "settlement";
          }
          if (this.gamePhase === "advancedAbility") {
            return "advancedAbility";
          }
          if (this.gamePhase === "archetype") {
            return "archetype";
          }
          if (this.gamePhase === "reward") {
            return "reward";
          }
          if (this.gamePhase === "event") {
            return "event";
          }
          if (this.gamePhase === "cleared") {
            return "cleared";
          }
          return "playing";
        };
        _proto.clearActiveRun = function clearActiveRun() {
          if (this.activeRunStorageBlocked) {
            console.warn("[Hulebu] active run storage is blocked; refusing to clear unreadable primary bytes");
            return;
          }
          var clearResult = this.activeRunSaveService.clear();
          if (clearResult.status !== "cleared") {
            console.warn("[Hulebu] active run clear failed", clearResult.error);
            return;
          }
          this.activeRunSnapshot = null;
          this.queueAccountProgressPush();
        };
        _proto.persistLastSettlement = function persistLastSettlement() {
          var snapshot = {
            runProfile: _extends({}, this.runProfile),
            reachedLevelOrder: this.currentDisplayLevelOrder,
            metaCoinsEarned: HULEBU_RUN_COMPLETE_META_COIN_REWARD,
            pickedRewards: this.runRewards.pickedRewards.length,
            summary: this.formatSettlementSummaryText()
          };
          this.lastSettlementSnapshot = snapshot;
          sys.localStorage.setItem(HULEBU_LAST_SETTLEMENT_STORAGE_KEY, JSON.stringify(snapshot));
        };
        _proto.persistMetaProgress = function persistMetaProgress() {
          var _this$runProfile$dail, _this$metaProgress$da, _extends2, _this$runProfile$adva;
          var activeDailySeed = this.runProfile.mode === "daily" ? (_this$runProfile$dail = this.runProfile.dailySeed) != null ? _this$runProfile$dail : this.getTodaySeed() : null;
          var nextProgress = _extends({}, this.metaProgress, {
            bestMainlineLevel: this.runProfile.mode === "mainline" ? Math.max(this.metaProgress.bestMainlineLevel, this.currentDisplayLevelOrder) : this.metaProgress.bestMainlineLevel,
            bestEndlessLayer: this.runProfile.mode === "endless" ? Math.max(this.metaProgress.bestEndlessLayer, this.currentDisplayLevelOrder) : this.metaProgress.bestEndlessLayer,
            dailyBestLevels: this.runProfile.mode === "daily" && activeDailySeed ? _extends({}, this.metaProgress.dailyBestLevels, (_extends2 = {}, _extends2[activeDailySeed] = Math.max((_this$metaProgress$da = this.metaProgress.dailyBestLevels[activeDailySeed]) != null ? _this$metaProgress$da : 0, this.currentDisplayLevelOrder), _extends2)) : this.metaProgress.dailyBestLevels,
            dailyStreak: this.metaProgress.dailyStreak,
            lastDailySeed: this.metaProgress.lastDailySeed,
            bestAdvancedTier: this.runProfile.mode === "advanced" ? getHigherAdvancedTier(this.metaProgress.bestAdvancedTier, (_this$runProfile$adva = this.runProfile.advancedTier) != null ? _this$runProfile$adva : null) : this.metaProgress.bestAdvancedTier
          });
          this.metaProgress = nextProgress;
          sys.localStorage.setItem(HULEBU_META_PROGRESS_STORAGE_KEY, JSON.stringify(nextProgress));
          this.queueAccountProgressPush();
        };
        _proto.persistMetaProfile = function persistMetaProfile() {
          var snapshot = {
            metaCoins: this.metaCoins,
            metaUpgrades: cloneMetaUpgradeState(this.metaUpgrades)
          };
          sys.localStorage.setItem(HULEBU_META_PROFILE_STORAGE_KEY, JSON.stringify(snapshot));
          this.queueAccountProgressPush();
        };
        _proto.persistAchievements = function persistAchievements(unlocks) {
          var next = mergeAchievementSnapshot(this.achievements, unlocks);
          this.achievements = next;
          sys.localStorage.setItem(HULEBU_ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(next));
          this.queueAccountProgressPush();
        };
        _proto.loadActiveRunSnapshot = function loadActiveRunSnapshot() {
          var loadResult = this.activeRunSaveService.load();
          switch (loadResult.status) {
            case "loaded":
              this.activeRunStorageBlocked = false;
              return loadResult.value;
            case "empty":
              this.activeRunStorageBlocked = false;
              return null;
            case "quarantined":
              this.activeRunStorageBlocked = false;
              console.warn("[Hulebu] invalid active run quarantined", loadResult.key, loadResult.reason);
              return null;
            case "error":
              this.activeRunStorageBlocked = true;
              console.warn("[Hulebu] active run load failed", loadResult.stage, loadResult.error);
              return this.activeRunSnapshot;
          }
        };
        _proto.readLastSettlementSnapshot = function readLastSettlementSnapshot() {
          var raw = sys.localStorage.getItem(HULEBU_LAST_SETTLEMENT_STORAGE_KEY);
          if (!raw) {
            return null;
          }
          try {
            var parsed = JSON.parse(raw);
            if (!parsed.runProfile || typeof parsed.reachedLevelOrder !== "number" || typeof parsed.metaCoinsEarned !== "number") {
              return null;
            }
            return {
              runProfile: parsed.runProfile,
              reachedLevelOrder: parsed.reachedLevelOrder,
              metaCoinsEarned: parsed.metaCoinsEarned,
              pickedRewards: typeof parsed.pickedRewards === "number" ? parsed.pickedRewards : 0,
              summary: typeof parsed.summary === "string" ? parsed.summary : ""
            };
          } catch (_unused) {
            return null;
          }
        };
        _proto.readMetaProgressSnapshot = function readMetaProgressSnapshot() {
          var raw = sys.localStorage.getItem(HULEBU_META_PROGRESS_STORAGE_KEY);
          if (!raw) {
            return createDefaultMetaProgressSnapshot();
          }
          try {
            var parsed = JSON.parse(raw);
            return {
              bestMainlineLevel: typeof parsed.bestMainlineLevel === "number" ? Math.max(0, parsed.bestMainlineLevel) : 0,
              bestEndlessLayer: typeof parsed.bestEndlessLayer === "number" ? Math.max(0, parsed.bestEndlessLayer) : 0,
              dailyBestLevels: parsed.dailyBestLevels && typeof parsed.dailyBestLevels === "object" ? Object.fromEntries(Object.entries(parsed.dailyBestLevels).flatMap(function (_ref2) {
                var seed = _ref2[0],
                  value = _ref2[1];
                return typeof value === "number" && value > 0 ? [[seed, value]] : [];
              })) : {},
              dailyStreak: typeof parsed.dailyStreak === "number" ? Math.max(0, Math.floor(parsed.dailyStreak)) : 0,
              lastDailySeed: typeof parsed.lastDailySeed === "string" && parsed.lastDailySeed ? parsed.lastDailySeed : null,
              bestAdvancedTier: parsed.bestAdvancedTier === "east" || parsed.bestAdvancedTier === "south" || parsed.bestAdvancedTier === "west" || parsed.bestAdvancedTier === "north" ? parsed.bestAdvancedTier : null
            };
          } catch (_unused2) {
            return createDefaultMetaProgressSnapshot();
          }
        };
        _proto.readMetaProfileSnapshot = function readMetaProfileSnapshot() {
          var raw = sys.localStorage.getItem(HULEBU_META_PROFILE_STORAGE_KEY);
          if (!raw) {
            return createDefaultMetaProfileSnapshot();
          }
          try {
            var parsed = JSON.parse(raw);
            return {
              metaCoins: typeof parsed.metaCoins === "number" ? Math.max(0, parsed.metaCoins) : HULEBU_META_INITIAL_COINS,
              metaUpgrades: cloneMetaUpgradeState(parsed.metaUpgrades)
            };
          } catch (_unused3) {
            return createDefaultMetaProfileSnapshot();
          }
        };
        _proto.readAchievementSnapshot = function readAchievementSnapshot() {
          var raw = sys.localStorage.getItem(HULEBU_ACHIEVEMENTS_STORAGE_KEY);
          if (!raw) {
            return {};
          }
          try {
            var parsed = JSON.parse(raw);
            return Object.fromEntries(HULEBU_ACHIEVEMENTS.flatMap(function (achievement) {
              var value = parsed[achievement.id];
              return typeof value === "string" && value ? [[achievement.id, value]] : [];
            }));
          } catch (_unused4) {
            return {};
          }
        };
        _proto.getLobbySubtitle = function getLobbySubtitle() {
          if (this.activeRunSnapshot) {
            return this.formatActiveRunSummary(this.activeRunSnapshot);
          }
          if (this.lastSettlementSnapshot) {
            return this.formatLastSettlementSummary(this.lastSettlementSnapshot);
          }
          return "选择模式，或先升级局外成长";
        };
        _proto.formatActiveRunSummary = function formatActiveRunSummary(snapshot) {
          var runLabel = snapshot.runProfile.displayName;
          return runLabel + " \xB7 \u7B2C " + snapshot.currentDisplayLevelOrder + " \u5173 \xB7 \u5956\u52B1 " + snapshot.runRewards.pickedRewards.length;
        };
        _proto.formatLastSettlementSummary = function formatLastSettlementSummary(snapshot) {
          return snapshot.summary || this.formatSettlementSummaryText(snapshot);
        };
        _proto.formatSettlementSummaryText = function formatSettlementSummaryText(snapshot) {
          var _snapshot;
          if (snapshot === void 0) {
            snapshot = null;
          }
          var source = (_snapshot = snapshot) != null ? _snapshot : {
            runProfile: this.runProfile,
            reachedLevelOrder: this.currentDisplayLevelOrder,
            metaCoinsEarned: HULEBU_RUN_COMPLETE_META_COIN_REWARD,
            pickedRewards: this.runRewards.pickedRewards.length,
            summary: ""
          };
          return source.runProfile.displayName + " \xB7 \u6700\u8FD1\u5230\u7B2C " + source.reachedLevelOrder + " \u5173 \xB7 \u94DC\u94B1 +" + source.metaCoinsEarned;
        };
        _proto.getMainlineProgressText = function getMainlineProgressText() {
          var _this$lastSettlementS;
          if (this.metaProgress.bestMainlineLevel > 0) {
            return "\u6700\u9AD8\u7B2C " + this.metaProgress.bestMainlineLevel + " \u5173";
          }
          return ((_this$lastSettlementS = this.lastSettlementSnapshot) == null ? void 0 : _this$lastSettlementS.runProfile.mode) === "mainline" ? "\u6700\u8FD1\u7B2C " + this.lastSettlementSnapshot.reachedLevelOrder + " \u5173" : "20 关";
        };
        _proto.getEndlessProgressText = function getEndlessProgressText() {
          return this.metaProgress.bestEndlessLayer > 0 ? "\u6700\u9AD8 " + this.metaProgress.bestEndlessLayer + " \u5C42" : "未冲层";
        };
        _proto.getDailyProgressText = function getDailyProgressText() {
          var _this$metaProgress$da2;
          var todaySeed = this.getTodaySeed();
          var bestToday = (_this$metaProgress$da2 = this.metaProgress.dailyBestLevels[todaySeed]) != null ? _this$metaProgress$da2 : 0;
          var mutator = getHulebuDailyMutatorProfile(todaySeed);
          var streakText = this.metaProgress.dailyStreak > 0 ? "\u8FDE " + this.metaProgress.dailyStreak + " \u5929" : "首日";
          if (bestToday > 0) {
            return mutator.rewardLabel + " \xB7 \u6700\u4F73 " + bestToday + " \u5173 \xB7 " + streakText;
          }
          return mutator.label + " \xB7 " + streakText;
        };
        _proto.getDailyCollectionSummaryText = function getDailyCollectionSummaryText() {
          var _this$metaProgress$da3;
          var todaySeed = this.getTodaySeed();
          var bestToday = (_this$metaProgress$da3 = this.metaProgress.dailyBestLevels[todaySeed]) != null ? _this$metaProgress$da3 : 0;
          var mutator = getHulebuDailyMutatorProfile(todaySeed);
          var streakText = this.metaProgress.dailyStreak > 0 ? "\u8FDE " + this.metaProgress.dailyStreak + " \u5929" : "今天是第一天";
          if (bestToday > 0) {
            return mutator.label + " / " + mutator.rewardLabel + " / \u6700\u4F73 " + bestToday + " \u5173 / " + streakText;
          }
          return mutator.label + " / " + mutator.rewardLabel + " / " + streakText;
        };
        _proto.getAdvancedProgressText = function getAdvancedProgressText() {
          if (!this.metaProgress.bestAdvancedTier) {
            return "尚未通关";
          }
          var label = this.metaProgress.bestAdvancedTier === "east" ? "东风" : this.metaProgress.bestAdvancedTier === "south" ? "南风" : this.metaProgress.bestAdvancedTier === "west" ? "西风" : "北风";
          return "\u5DF2\u5230 " + label;
        };
        _proto.formatMetaUpgradeSummary = function formatMetaUpgradeSummary() {
          return "\u69FD" + this.metaUpgrades.reserveBonus + " \u62A4" + this.metaUpgrades.shieldBonus + " \u5DE5" + this.metaUpgrades.toolBonus + " \u6CB3" + this.metaUpgrades.riverBonus + " \u94B1" + this.metaUpgrades.startingCoins + " \u89C6" + this.metaUpgrades.visionBonus;
        };
        _proto.getAccountSyncStatusText = function getAccountSyncStatusText() {
          return this.accountSyncMessage;
        };
        _proto.getNextLockedAchievement = function getNextLockedAchievement() {
          var _HULEBU_ACHIEVEMENTS$,
            _this28 = this;
          return (_HULEBU_ACHIEVEMENTS$ = HULEBU_ACHIEVEMENTS.find(function (achievement) {
            return !_this28.achievements[achievement.id];
          })) != null ? _HULEBU_ACHIEVEMENTS$ : null;
        };
        _proto.formatAchievementListSummary = function formatAchievementListSummary() {
          var _this29 = this;
          var unlockedTitles = HULEBU_ACHIEVEMENTS.filter(function (achievement) {
            return Boolean(_this29.achievements[achievement.id]);
          }).slice(0, 3).map(function (achievement) {
            return achievement.title;
          });
          return unlockedTitles.length > 0 ? "\u9996\u6279\u56FE\u9274\uFF1A" + unlockedTitles.join(" / ") : "首批图鉴：尚未解锁";
        };
        _proto.buildAchievementUnlocks = function buildAchievementUnlocks() {
          var unlocks = {};
          var now = this.createAchievementTimestamp();
          if (this.runProfile.mode === "mainline") {
            unlocks["mainline-first-clear"] = now;
            if (this.currentDisplayLevelOrder >= 20) {
              unlocks["boss-hulebu-king"] = now;
            }
          }
          if (this.runProfile.mode === "daily") {
            unlocks["daily-clear"] = now;
          }
          if (this.metaProgress.bestEndlessLayer >= 21 || this.runProfile.mode === "endless" && this.currentDisplayLevelOrder >= 21) {
            unlocks["endless-first-step"] = now;
          }
          if (this.metaProgress.bestEndlessLayer >= 25 || this.runProfile.mode === "endless" && this.currentDisplayLevelOrder >= 25) {
            unlocks["endless-layer-25"] = now;
          }
          if (this.metaProgress.bestAdvancedTier === "west" || this.metaProgress.bestAdvancedTier === "north" || this.runProfile.mode === "advanced" && (this.runProfile.advancedTier === "west" || this.runProfile.advancedTier === "north")) {
            unlocks["ascension-west-clear"] = now;
          }
          return unlocks;
        };
        _proto.createAchievementTimestamp = function createAchievementTimestamp() {
          return new Date().toISOString().slice(0, 10);
        };
        _proto.resolveAdvancedAbilityById = function resolveAdvancedAbilityById(profile, abilityId) {
          var _getHulebuAdvancedAbi2;
          if (!abilityId) {
            return null;
          }
          return (_getHulebuAdvancedAbi2 = getHulebuAdvancedAbilityChoices(profile).find(function (choice) {
            return choice.id === abilityId;
          })) != null ? _getHulebuAdvancedAbi2 : null;
        };
        _proto.applySelectedAdvancedAbilityRewards = function applySelectedAdvancedAbilityRewards() {
          var _this30 = this;
          if (!this.selectedAdvancedAbility) {
            return;
          }
          this.selectedAdvancedAbility.rewardIds.forEach(function (rewardId) {
            _this30.runRewards = applyHulebuRewardToRunState(_this30.runRewards, rewardId);
          });
        };
        _proto.getDisplayLevelOrderForFlow = function getDisplayLevelOrderForFlow(displayOrder) {
          if (displayOrder === void 0) {
            displayOrder = this.currentDisplayLevelOrder;
          }
          if (this.runProfile.mode === "mainline") {
            return displayOrder;
          }
          return (displayOrder - 1) % this.contentRepository.getLevelCount() + 1;
        };
        _proto.getRunModeLabel = function getRunModeLabel() {
          return this.runProfile.mode === "mainline" ? "" : this.runProfile.displayName + " ";
        };
        _proto.getTodaySeed = function getTodaySeed() {
          var date = new Date();
          var year = date.getFullYear();
          var month = String(date.getMonth() + 1).padStart(2, "0");
          var day = String(date.getDate()).padStart(2, "0");
          return year + "-" + month + "-" + day;
        };
        _proto.persistDailyParticipation = function persistDailyParticipation(dailySeed) {
          var previousSeed = this.metaProgress.lastDailySeed;
          var nextStreak = previousSeed === dailySeed ? Math.max(1, this.metaProgress.dailyStreak) : Math.max(1, this.metaProgress.dailyStreak + 1);
          this.metaProgress = _extends({}, this.metaProgress, {
            dailyStreak: nextStreak,
            lastDailySeed: dailySeed
          });
          sys.localStorage.setItem(HULEBU_META_PROGRESS_STORAGE_KEY, JSON.stringify(this.metaProgress));
          this.queueAccountProgressPush();
        };
        _proto.syncAccountProgressOnLobbyEntry = function syncAccountProgressOnLobbyEntry() {
          if (!this.canUseAccountProgressSync()) {
            this.accountSyncState = "local";
            this.accountSyncMessage = "账号：当前使用本地档案";
            this.refreshAccountSyncOverlay();
            return;
          }
          if (this.accountSyncPromise) {
            return;
          }
          void this.hydrateAccountProgress();
        };
        _proto.canUseAccountProgressSync = function canUseAccountProgressSync() {
          return typeof fetch === "function" && typeof window !== "undefined";
        };
        _proto.refreshAccountSyncOverlay = function refreshAccountSyncOverlay() {
          if (this.gamePhase === "lobby") {
            this.showLobbyOverlay();
            return;
          }
          if (this.gamePhase === "collection") {
            this.showCollectionOverlay();
          }
        };
        _proto.queueAccountProgressPush = function queueAccountProgressPush(immediate) {
          var _this31 = this;
          if (immediate === void 0) {
            immediate = false;
          }
          if (this.suppressAccountSyncPush || !this.canUseAccountProgressSync()) {
            return;
          }
          if (this.accountSyncTimer) {
            globalThis.clearTimeout(this.accountSyncTimer);
          }
          this.accountSyncTimer = globalThis.setTimeout(function () {
            _this31.accountSyncTimer = null;
            void _this31.pushAccountProgress();
          }, immediate ? 0 : 320);
        };
        _proto.hydrateAccountProgress = /*#__PURE__*/function () {
          var _hydrateAccountProgress = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee2() {
            var _this32 = this;
            var task;
            return _regeneratorRuntime().wrap(function _callee2$(_context2) {
              while (1) switch (_context2.prev = _context2.next) {
                case 0:
                  this.accountSyncState = "syncing";
                  this.accountSyncMessage = "账号：正在同步";
                  this.refreshAccountSyncOverlay();
                  task = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee() {
                    var accountProgress, mergedProgress;
                    return _regeneratorRuntime().wrap(function _callee$(_context) {
                      while (1) switch (_context.prev = _context.next) {
                        case 0:
                          _context.prev = 0;
                          _context.next = 3;
                          return _this32.fetchAccountProgress();
                        case 3:
                          accountProgress = _context.sent;
                          if (!(accountProgress === "guest")) {
                            _context.next = 8;
                            break;
                          }
                          _this32.accountSyncState = "guest";
                          _this32.accountSyncMessage = "账号：未登录，继续使用本地档";
                          return _context.abrupt("return");
                        case 8:
                          if (accountProgress) {
                            _context.next = 12;
                            break;
                          }
                          _this32.accountSyncState = "local";
                          _this32.accountSyncMessage = "账号：接口不可用，继续使用本地档";
                          return _context.abrupt("return");
                        case 12:
                          mergedProgress = _this32.mergeLocalAndAccountProgress(accountProgress);
                          _this32.applyMergedAccountProgress(mergedProgress);
                          _this32.accountSyncState = "ready";
                          _this32.accountSyncMessage = "账号：已同步长期进度";
                          _this32.queueAccountProgressPush(true);
                          _context.next = 24;
                          break;
                        case 19:
                          _context.prev = 19;
                          _context.t0 = _context["catch"](0);
                          console.warn("[Hulebu] account progress hydrate failed", _context.t0);
                          _this32.accountSyncState = "error";
                          _this32.accountSyncMessage = "账号：同步失败，继续使用本地档";
                        case 24:
                          _context.prev = 24;
                          _this32.accountSyncPromise = null;
                          _this32.refreshAccountSyncOverlay();
                          return _context.finish(24);
                        case 28:
                        case "end":
                          return _context.stop();
                      }
                    }, _callee, null, [[0, 19, 24, 28]]);
                  }))();
                  this.accountSyncPromise = task;
                  _context2.next = 7;
                  return task;
                case 7:
                case "end":
                  return _context2.stop();
              }
            }, _callee2, this);
          }));
          function hydrateAccountProgress() {
            return _hydrateAccountProgress.apply(this, arguments);
          }
          return hydrateAccountProgress;
        }();
        _proto.pushAccountProgress = /*#__PURE__*/function () {
          var _pushAccountProgress = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee3() {
            var response;
            return _regeneratorRuntime().wrap(function _callee3$(_context3) {
              while (1) switch (_context3.prev = _context3.next) {
                case 0:
                  if (!(this.suppressAccountSyncPush || !this.canUseAccountProgressSync())) {
                    _context3.next = 2;
                    break;
                  }
                  return _context3.abrupt("return");
                case 2:
                  _context3.prev = 2;
                  _context3.next = 5;
                  return fetch(HULEBU_ACCOUNT_PROGRESS_ENDPOINT, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                      "Content-Type": "application/json",
                      "Cache-Control": "no-store"
                    },
                    body: JSON.stringify(this.createAccountProgressPayload())
                  });
                case 5:
                  response = _context3.sent;
                  if (!(response.status === 401)) {
                    _context3.next = 11;
                    break;
                  }
                  this.accountSyncState = "guest";
                  this.accountSyncMessage = "账号：未登录，继续使用本地档";
                  this.refreshAccountSyncOverlay();
                  return _context3.abrupt("return");
                case 11:
                  if (response.ok) {
                    _context3.next = 16;
                    break;
                  }
                  this.accountSyncState = "error";
                  this.accountSyncMessage = "账号：同步失败，继续使用本地档";
                  this.refreshAccountSyncOverlay();
                  return _context3.abrupt("return");
                case 16:
                  this.accountSyncState = "ready";
                  this.accountSyncMessage = "账号：已同步长期进度";
                  this.refreshAccountSyncOverlay();
                  _context3.next = 27;
                  break;
                case 21:
                  _context3.prev = 21;
                  _context3.t0 = _context3["catch"](2);
                  console.warn("[Hulebu] account progress push failed", _context3.t0);
                  this.accountSyncState = "error";
                  this.accountSyncMessage = "账号：同步失败，继续使用本地档";
                  this.refreshAccountSyncOverlay();
                case 27:
                case "end":
                  return _context3.stop();
              }
            }, _callee3, this, [[2, 21]]);
          }));
          function pushAccountProgress() {
            return _pushAccountProgress.apply(this, arguments);
          }
          return pushAccountProgress;
        }();
        _proto.fetchAccountProgress = /*#__PURE__*/function () {
          var _fetchAccountProgress = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee4() {
            var response;
            return _regeneratorRuntime().wrap(function _callee4$(_context4) {
              while (1) switch (_context4.prev = _context4.next) {
                case 0:
                  _context4.next = 2;
                  return fetch(HULEBU_ACCOUNT_PROGRESS_ENDPOINT, {
                    method: "GET",
                    credentials: "include",
                    headers: {
                      "Cache-Control": "no-store"
                    }
                  });
                case 2:
                  response = _context4.sent;
                  if (!(response.status === 401)) {
                    _context4.next = 5;
                    break;
                  }
                  return _context4.abrupt("return", "guest");
                case 5:
                  if (response.ok) {
                    _context4.next = 7;
                    break;
                  }
                  return _context4.abrupt("return", null);
                case 7:
                  _context4.t0 = sanitizeAccountProgressRecord;
                  _context4.next = 10;
                  return response.json()["catch"](function () {
                    return null;
                  });
                case 10:
                  _context4.t1 = _context4.sent;
                  return _context4.abrupt("return", (0, _context4.t0)(_context4.t1));
                case 12:
                case "end":
                  return _context4.stop();
              }
            }, _callee4);
          }));
          function fetchAccountProgress() {
            return _fetchAccountProgress.apply(this, arguments);
          }
          return fetchAccountProgress;
        }();
        _proto.createAccountProgressPayload = function createAccountProgressPayload() {
          return {
            bankedCoins: Math.max(0, this.metaCoins),
            bestEndlessLayer: Math.max(0, this.metaProgress.bestEndlessLayer),
            bestAscensionLevel: mapAdvancedTierToAccountLevel(this.metaProgress.bestAdvancedTier),
            dailyBestLevels: _extends({}, this.metaProgress.dailyBestLevels),
            dailyStreak: Math.max(0, this.metaProgress.dailyStreak),
            lastDailySeed: this.metaProgress.lastDailySeed,
            achievements: _extends({}, this.achievements),
            upgrades: {
              reserveBonus: this.metaUpgrades.reserveBonus,
              shieldBonus: this.metaUpgrades.shieldBonus,
              toolBonus: this.metaUpgrades.toolBonus,
              riverBonus: this.metaUpgrades.riverBonus,
              startingCoins: this.metaUpgrades.startingCoins,
              visionBonus: this.metaUpgrades.visionBonus
            },
            activeRun: createCocosAccountActiveRunPayload(this.activeRunSnapshot)
          };
        };
        _proto.mergeLocalAndAccountProgress = function mergeLocalAndAccountProgress(accountProgress) {
          var _localProgress$lastDa;
          var localProgress = this.createAccountProgressPayload();
          return {
            bankedCoins: Math.max(localProgress.bankedCoins, accountProgress.bankedCoins),
            bestEndlessLayer: Math.max(localProgress.bestEndlessLayer, accountProgress.bestEndlessLayer),
            bestAscensionLevel: Math.max(localProgress.bestAscensionLevel, accountProgress.bestAscensionLevel),
            dailyBestLevels: mergeNumberMaps(accountProgress.dailyBestLevels, localProgress.dailyBestLevels),
            dailyStreak: Math.max(localProgress.dailyStreak, accountProgress.dailyStreak),
            lastDailySeed: (_localProgress$lastDa = localProgress.lastDailySeed) != null ? _localProgress$lastDa : accountProgress.lastDailySeed,
            achievements: _extends({}, accountProgress.achievements, localProgress.achievements),
            upgrades: mergeNumberMaps(accountProgress.upgrades, localProgress.upgrades),
            activeRun: pickLatestAccountActiveRun(accountProgress.activeRun, localProgress.activeRun)
          };
        };
        _proto.applyMergedAccountProgress = function applyMergedAccountProgress(progress) {
          this.suppressAccountSyncPush = true;
          try {
            var _progress$upgrades$re, _progress$upgrades$sh, _progress$upgrades$to, _progress$upgrades$ri, _progress$upgrades$st, _progress$upgrades$vi;
            this.metaCoins = progress.bankedCoins;
            this.metaUpgrades = {
              reserveBonus: (_progress$upgrades$re = progress.upgrades.reserveBonus) != null ? _progress$upgrades$re : this.metaUpgrades.reserveBonus,
              shieldBonus: (_progress$upgrades$sh = progress.upgrades.shieldBonus) != null ? _progress$upgrades$sh : this.metaUpgrades.shieldBonus,
              toolBonus: (_progress$upgrades$to = progress.upgrades.toolBonus) != null ? _progress$upgrades$to : this.metaUpgrades.toolBonus,
              riverBonus: (_progress$upgrades$ri = progress.upgrades.riverBonus) != null ? _progress$upgrades$ri : this.metaUpgrades.riverBonus,
              startingCoins: (_progress$upgrades$st = progress.upgrades.startingCoins) != null ? _progress$upgrades$st : this.metaUpgrades.startingCoins,
              visionBonus: (_progress$upgrades$vi = progress.upgrades.visionBonus) != null ? _progress$upgrades$vi : this.metaUpgrades.visionBonus
            };
            this.metaProgress = _extends({}, this.metaProgress, {
              bestEndlessLayer: progress.bestEndlessLayer,
              dailyBestLevels: _extends({}, progress.dailyBestLevels),
              dailyStreak: progress.dailyStreak,
              lastDailySeed: progress.lastDailySeed,
              bestAdvancedTier: getHigherAdvancedTier(this.metaProgress.bestAdvancedTier, mapAccountLevelToAdvancedTier(progress.bestAscensionLevel))
            });
            this.achievements = _extends({}, progress.achievements);
            var mergedActiveRun = this.decodeAccountActiveRunSnapshot(progress.activeRun);
            if (mergedActiveRun) {
              var snapshot = mergedActiveRun;
              var saveResult = this.activeRunSaveService.save(snapshot);
              if (saveResult.status === "committed") {
                this.activeRunSnapshot = snapshot;
              }
            } else if (progress.activeRun === null) {
              var clearResult = this.activeRunSaveService.clear();
              if (clearResult.status === "cleared") {
                this.activeRunSnapshot = null;
              }
            }
            sys.localStorage.setItem(HULEBU_META_PROFILE_STORAGE_KEY, JSON.stringify({
              metaCoins: this.metaCoins,
              metaUpgrades: this.metaUpgrades
            }));
            sys.localStorage.setItem(HULEBU_META_PROGRESS_STORAGE_KEY, JSON.stringify(this.metaProgress));
            sys.localStorage.setItem(HULEBU_ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(this.achievements));
          } finally {
            this.suppressAccountSyncPush = false;
          }
        };
        _proto.decodeAccountActiveRunSnapshot = function decodeAccountActiveRunSnapshot(activeRun) {
          if (!activeRun || typeof activeRun.cocosSnapshot !== "object" || !activeRun.cocosSnapshot) {
            return null;
          }
          var values = new Map([[HULEBU_ACTIVE_RUN_STORAGE_KEY, JSON.stringify(activeRun.cocosSnapshot)]]);
          var service = this.createActiveRunSaveService({
            getItem: function getItem(key) {
              var _values$get;
              return (_values$get = values.get(key)) != null ? _values$get : null;
            },
            setItem: function setItem(key, value) {
              return values.set(key, value);
            },
            removeItem: function removeItem(key) {
              values["delete"](key);
            }
          });
          var loadResult = service.load();
          return loadResult.status === "loaded" ? loadResult.value : null;
        };
        _proto.prepareFlowOverlay = function prepareFlowOverlay() {
          var _this$rewardOverlay4;
          this.hideTutorialGuide();
          var overlay = (_this$rewardOverlay4 = this.rewardOverlay) != null ? _this$rewardOverlay4 : this.ensureChild(this.node, "RewardOverlay");
          this.rewardOverlay = overlay;
          overlay.active = true;
          overlay.layer = this.node.layer;
          overlay.setPosition(new Vec3(0, 0, 0));
          overlay.setSiblingIndex(this.node.children.length - 1);
          this.metaFlowHitAreas = [];
          overlay.children.slice().forEach(function (child) {
            child.removeFromParent();
            child.destroy();
          });
          return overlay;
        };
        _proto.handleMetaFlowInputEnd = function handleMetaFlowInputEnd(pointer) {
          var _this$latestLayout25;
          if (this.gamePhase !== "title" && this.gamePhase !== "lobby" && this.gamePhase !== "modes" && this.gamePhase !== "map" && this.gamePhase !== "cleared" && this.gamePhase !== "failed") {
            return;
          }
          var topY = ((_this$latestLayout25 = this.latestLayout) != null ? _this$latestLayout25 : resolveHulebuRuntimeLayout()).height - pointer.y;
          var hit = [].concat(this.metaFlowHitAreas).reverse().find(function (area) {
            return Math.abs(pointer.x - area.centerX) <= area.halfWidth && Math.abs(topY - area.centerY) <= area.halfHeight;
          });
          hit == null || hit.handler();
        };
        _proto.hideFlowOverlay = function hideFlowOverlay() {
          if (this.rewardOverlay) {
            this.rewardOverlay.active = false;
          }
        };
        _proto.drawOverlayPanel = function drawOverlayPanel(overlay, layout, width, height, spritePath) {
          var _backdrop$getComponen;
          if (width === void 0) {
            width = 300;
          }
          if (height === void 0) {
            height = 186;
          }
          if (spritePath === void 0) {
            spritePath = OVERLAY_PANEL_BG_SPRITE;
          }
          var backdrop = this.drawRoundedPanel(overlay, "OverlayBackdrop", layout.width / 2, layout.height / 2, layout.width, layout.height, 0, OVERLAY_BACKDROP, OVERLAY_BACKDROP, 0, layout);
          (_backdrop$getComponen = backdrop.getComponent(BlockInputEvents)) != null ? _backdrop$getComponen : backdrop.addComponent(BlockInputEvents);
          var panel = this.drawRoundedPanel(overlay, "OverlayPanel", layout.width / 2, layout.height / 2, scaleLayoutValue(width, layout.scale), scaleLayoutValue(height, layout.scale), scaleLayoutValue(16, layout.scale), PLAQUE_FILL, PLAQUE_STROKE, scaleLayoutValue(4, layout.scale), layout);
          this.applyOverlayPanelSprite(panel, layout, width, height, spritePath);
        };
        _proto.writeOverlayLabel = function writeOverlayLabel(overlay, name, text, fontSize, color, yOffset) {
          var _this$latestLayout26, _labelNode$getCompone, _labelNode$getCompone2;
          var labelNode = this.ensureChild(overlay, name);
          var layout = (_this$latestLayout26 = this.latestLayout) != null ? _this$latestLayout26 : resolveHulebuRuntimeLayout();
          labelNode.layer = overlay.layer;
          labelNode.setPosition(new Vec3(0, scaleLayoutValue(yOffset, layout.scale), 1));
          var labelTransform = (_labelNode$getCompone = labelNode.getComponent(UITransform)) != null ? _labelNode$getCompone : labelNode.addComponent(UITransform);
          labelTransform.setContentSize(scaleLayoutValue(280, layout.scale), scaleLayoutValue(36, layout.scale));
          var label = (_labelNode$getCompone2 = labelNode.getComponent(Label)) != null ? _labelNode$getCompone2 : labelNode.addComponent(Label);
          label.string = text;
          label.fontSize = scaleLayoutValue(fontSize, layout.scale);
          label.lineHeight = scaleLayoutValue(fontSize + 5, layout.scale);
          label.horizontalAlign = Label.HorizontalAlign.CENTER;
          label.verticalAlign = Label.VerticalAlign.CENTER;
          label.color = color;
        };
        _proto.writeOverlaySummaryLine = function writeOverlaySummaryLine(overlay, name, text, yOffset) {
          var _this$latestLayout27, _labelNode$getCompone3, _labelNode$getCompone4;
          var labelNode = this.ensureChild(overlay, name);
          var layout = (_this$latestLayout27 = this.latestLayout) != null ? _this$latestLayout27 : resolveHulebuRuntimeLayout();
          labelNode.layer = overlay.layer;
          labelNode.setPosition(new Vec3(0, scaleLayoutValue(yOffset, layout.scale), 1));
          var labelTransform = (_labelNode$getCompone3 = labelNode.getComponent(UITransform)) != null ? _labelNode$getCompone3 : labelNode.addComponent(UITransform);
          labelTransform.setContentSize(scaleLayoutValue(296, layout.scale), scaleLayoutValue(28, layout.scale));
          var label = (_labelNode$getCompone4 = labelNode.getComponent(Label)) != null ? _labelNode$getCompone4 : labelNode.addComponent(Label);
          label.string = text;
          label.fontSize = scaleLayoutValue(12, layout.scale);
          label.lineHeight = scaleLayoutValue(17, layout.scale);
          label.horizontalAlign = Label.HorizontalAlign.LEFT;
          label.verticalAlign = Label.VerticalAlign.CENTER;
          label.color = new Color(96, 64, 38, 255);
        };
        _proto.createOverlayButton = function createOverlayButton(overlay, name, text, x, y, handler, width, height, secondaryText) {
          var _this$latestLayout28, _node$getComponent;
          if (width === void 0) {
            width = 116;
          }
          if (height === void 0) {
            height = 44;
          }
          if (secondaryText === void 0) {
            secondaryText = "";
          }
          var layout = (_this$latestLayout28 = this.latestLayout) != null ? _this$latestLayout28 : resolveHulebuRuntimeLayout();
          var node = this.drawRoundedPanel(overlay, name, layout.width / 2 + scaleLayoutValue(x, layout.scale), layout.height / 2 + scaleLayoutValue(y, layout.scale), scaleLayoutValue(width, layout.scale), scaleLayoutValue(height, layout.scale), scaleLayoutValue(9, layout.scale), TOOL_FILL, PLAQUE_STROKE, scaleLayoutValue(3, layout.scale), layout);
          (_node$getComponent = node.getComponent(Button)) != null ? _node$getComponent : node.addComponent(Button);
          node.on(Node.EventType.TOUCH_END, handler, this);
          node.on(Button.EventType.CLICK, handler, this);
          if (secondaryText) {
            this.writeShellLabel(node, "Label", text, scaleLayoutValue(15, layout.scale), new Color(255, 246, 216, 255), scaleLayoutValue(15, layout.scale));
            this.writeShellLabel(node, "MetaLabel", secondaryText, scaleLayoutValue(10, layout.scale), new Color(238, 211, 158, 255), scaleLayoutValue(-20, layout.scale));
          } else {
            this.writeShellLabel(node, "Label", text, scaleLayoutValue(15, layout.scale), new Color(255, 246, 216, 255));
          }
          return node;
        };
        _proto.drawMetaFlowBackdrop = function drawMetaFlowBackdrop(overlay, layout, _fillViewport) {
          var _node$getComponent2, _node$getComponent3, _backdrop$getComponen2;
          // The fitted viewport (visibleSize) can be smaller than the physical canvas
          // under SHOW_ALL in the editor simulator, which leaves dark bars. Size the
          // backdrop to the FULL canvas (frame/dpr in design px) and center it on the
          // canvas, so the art always covers the whole screen including the letterbox.
          var node = this.ensureChild(overlay, "MetaFlowScene");
          node.layer = overlay.layer;
          node.setPosition(new Vec3(0, 0, 1));
          var backdropWidth = layout.backdropWidth;
          var backdropHeight = layout.backdropHeight;
          var uiTransform = (_node$getComponent2 = node.getComponent(UITransform)) != null ? _node$getComponent2 : node.addComponent(UITransform);
          uiTransform.setContentSize(backdropWidth, backdropHeight);
          var sprite = (_node$getComponent3 = node.getComponent(Sprite)) != null ? _node$getComponent3 : node.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.type = Sprite.Type.SIMPLE;
          sprite.spriteFrame = null;
          resources.load(this.resolveMetaFlowBackgroundSprite(), SpriteFrame, function (error, spriteFrame) {
            if (error || !spriteFrame) {
              return;
            }
            safeApplySpriteFrame(node, sprite, spriteFrame);
          });
          node.setSiblingIndex(0);
          var backdropColor = this.resolveMetaFlowBackdropColor();
          var backdrop = this.drawRoundedPanel(overlay, "MetaFlowBackdrop", 0, 0, backdropWidth, backdropHeight, 0, backdropColor, backdropColor, 0);
          (_backdrop$getComponen2 = backdrop.getComponent(BlockInputEvents)) != null ? _backdrop$getComponen2 : backdrop.addComponent(BlockInputEvents);
          backdrop.setSiblingIndex(1);
        };
        _proto.resolveMetaFlowBackgroundSprite = function resolveMetaFlowBackgroundSprite() {
          if (this.gamePhase === "title" || this.gamePhase === "lobby" || this.gamePhase === "modes" || this.gamePhase === "meta" || this.gamePhase === "collection" || this.gamePhase === "advanced" || this.gamePhase === "advancedAbility" || this.gamePhase === "archetype") {
            return HULEBU_V3_UI_SPRITES.jadeTable.background;
          }
          if (this.gamePhase === "map") {
            return HULEBU_V3_UI_SPRITES.jadeTable.background;
          }
          if (this.gamePhase === "cleared" || this.gamePhase === "failed" || this.gamePhase === "reward") {
            return HULEBU_V3_UI_SPRITES.backgrounds.result;
          }
          if (this.gamePhase === "playing") {
            return HULEBU_V3_UI_SPRITES.backgrounds.gameplay;
          }
          return HULEBU_V3_UI_SPRITES.backgrounds.map;
        };
        _proto.resolveMetaFlowBackdropColor = function resolveMetaFlowBackdropColor() {
          if (this.gamePhase === "cleared" || this.gamePhase === "failed" || this.gamePhase === "reward") {
            return new Color(35, 28, 36, 150);
          }
          return new Color(255, 247, 236, 18);
        };
        _proto.drawMetaFlowSprite = function drawMetaFlowSprite(root, name, spritePath, x, y, width, height, layout, sliced) {
          var _node$getComponent4, _node$getComponent5;
          if (sliced === void 0) {
            sliced = false;
          }
          var node = this.ensureChild(root, name);
          node.layer = root.layer;
          node.setPosition(new Vec3(centerLayoutX(scaleLayoutValue(x, layout.scale), layout), centerLayoutY(layout.height - scaleLayoutValue(y, layout.scale), layout), 1));
          var uiTransform = (_node$getComponent4 = node.getComponent(UITransform)) != null ? _node$getComponent4 : node.addComponent(UITransform);
          uiTransform.setContentSize(scaleLayoutValue(width, layout.scale), scaleLayoutValue(height, layout.scale));
          var sprite = (_node$getComponent5 = node.getComponent(Sprite)) != null ? _node$getComponent5 : node.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.type = sliced ? Sprite.Type.SLICED : Sprite.Type.SIMPLE;
          sprite.spriteFrame = null;
          resources.load(spritePath, SpriteFrame, function (error, spriteFrame) {
            if (error || !spriteFrame) {
              return;
            }
            safeApplySpriteFrame(node, sprite, spriteFrame);
          });
          return node;
        };
        _proto.drawMetaFlowChildSprite = function drawMetaFlowChildSprite(root, name, spritePath, x, y, width, height, layout, sliced) {
          var _node$getComponent6, _node$getComponent7;
          if (sliced === void 0) {
            sliced = false;
          }
          var node = this.ensureChild(root, name);
          node.layer = root.layer;
          node.setPosition(new Vec3(scaleLayoutValue(x, layout.scale), scaleLayoutValue(y, layout.scale), 2));
          var uiTransform = (_node$getComponent6 = node.getComponent(UITransform)) != null ? _node$getComponent6 : node.addComponent(UITransform);
          uiTransform.setContentSize(scaleLayoutValue(width, layout.scale), scaleLayoutValue(height, layout.scale));
          var sprite = (_node$getComponent7 = node.getComponent(Sprite)) != null ? _node$getComponent7 : node.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.type = sliced ? Sprite.Type.SLICED : Sprite.Type.SIMPLE;
          sprite.spriteFrame = null;
          resources.load(spritePath, SpriteFrame, function (error, spriteFrame) {
            if (error || !spriteFrame) {
              return;
            }
            safeApplySpriteFrame(node, sprite, spriteFrame);
          });
          return node;
        };
        _proto.drawMetaFlowTile = function drawMetaFlowTile(root, name, tileKey, x, y, width, height, angle, layout) {
          var _node$getComponent8, _node$getComponent9;
          var node = this.ensureChild(root, name);
          node.layer = root.layer;
          node.setPosition(new Vec3(centerLayoutX(scaleLayoutValue(x, layout.scale), layout), centerLayoutY(layout.height - scaleLayoutValue(y, layout.scale), layout), 2));
          node.angle = angle;
          var uiTransform = (_node$getComponent8 = node.getComponent(UITransform)) != null ? _node$getComponent8 : node.addComponent(UITransform);
          uiTransform.setContentSize(scaleLayoutValue(width, layout.scale), scaleLayoutValue(height, layout.scale));
          var sprite = (_node$getComponent9 = node.getComponent(Sprite)) != null ? _node$getComponent9 : node.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.spriteFrame = null;
          node.active = false;
          this.tileSpriteCatalog.loadTileSpriteFrame(tileKey, function (spriteFrame) {
            if (!spriteFrame || !safeApplySpriteFrame(node, sprite, spriteFrame)) {
              return;
            }
            node.active = true;
          });
          return node;
        };
        _proto.drawMetaFlowButton = function drawMetaFlowButton(root, name, spritePath, text, x, y, width, height, handler, layout, sliced, textColor) {
          var _node$getComponent10;
          if (sliced === void 0) {
            sliced = false;
          }
          if (textColor === void 0) {
            textColor = new Color(255, 242, 204, 255);
          }
          var node = this.drawMetaFlowSprite(root, name, spritePath, x, y, width, height, layout, sliced);
          var button = (_node$getComponent10 = node.getComponent(Button)) != null ? _node$getComponent10 : node.addComponent(Button);
          button.transition = Button.Transition.NONE;
          node.off(Button.EventType.CLICK);
          node.on(Button.EventType.CLICK, handler, this);
          this.metaFlowHitAreas.push({
            centerX: scaleLayoutValue(x, layout.scale),
            centerY: scaleLayoutValue(y, layout.scale),
            halfWidth: scaleLayoutValue(width / 2, layout.scale),
            halfHeight: scaleLayoutValue(height / 2, layout.scale),
            handler: handler
          });
          this.drawMetaFlowChildLabel(node, "Label", text, 0, 5, width - 24, Math.max(26, height - 18), 16, textColor, layout);
          return node;
        };
        _proto.drawMetaFlowLabel = function drawMetaFlowLabel(root, name, text, x, y, width, height, fontSize, color, layout) {
          var node = this.ensureChild(root, name);
          node.layer = root.layer;
          node.setPosition(new Vec3(centerLayoutX(scaleLayoutValue(x, layout.scale), layout), centerLayoutY(layout.height - scaleLayoutValue(y, layout.scale), layout), 3));
          return this.configureMetaFlowLabel(node, text, width, height, fontSize, color, layout);
        };
        _proto.drawMetaFlowLeftLabel = function drawMetaFlowLeftLabel(root, name, text, x, y, width, height, fontSize, color, layout) {
          var label = this.drawMetaFlowLabel(root, name, text, x, y, width, height, fontSize, color, layout);
          label.horizontalAlign = Label.HorizontalAlign.LEFT;
          return label;
        };
        _proto.drawMetaFlowSurface = function drawMetaFlowSurface(root, name, x, y, width, height, layout, fillColor, strokeColor, radius) {
          if (fillColor === void 0) {
            fillColor = HULEBU_META_FLOW_SURFACE_FILL;
          }
          if (strokeColor === void 0) {
            strokeColor = HULEBU_META_FLOW_SURFACE_STROKE;
          }
          if (radius === void 0) {
            radius = 14;
          }
          return this.drawRoundedPanel(root, name, centerLayoutX(scaleLayoutValue(x, layout.scale), layout), centerLayoutY(layout.height - scaleLayoutValue(y, layout.scale), layout), scaleLayoutValue(width, layout.scale), scaleLayoutValue(height, layout.scale), scaleLayoutValue(radius, layout.scale), fillColor, strokeColor, scaleLayoutValue(2, layout.scale));
        }

        // Show generated UI art on a node as its only visible content. The Button /
        // hit-area wiring on the node is untouched, so it stays clickable; we only
        // swap the flat Graphics fill for the painted card / button art.
        ;

        _proto.applyMetaFlowArt = function applyMetaFlowArt(node, spritePath, sliced) {
          var _node$getComponent11, _art$getComponent, _art$getComponent2;
          // Flat painted fill stays only as the hit-area / fallback; the painted art
          // is a dedicated back-most child sprite (same reliable path as the mascot
          // pedestal), so a trimmed sprite frame never collapses the node size.
          var uiTransform = (_node$getComponent11 = node.getComponent(UITransform)) != null ? _node$getComponent11 : node.addComponent(UITransform);
          var _uiTransform$contentS = uiTransform.contentSize,
            width = _uiTransform$contentS.width,
            height = _uiTransform$contentS.height;
          var graphics = node.getComponent(Graphics);
          if (graphics) {
            graphics.enabled = false;
          }
          var art = this.ensureChild(node, "Art");
          art.layer = node.layer;
          art.setPosition(new Vec3(0, 0, -1));
          var artTransform = (_art$getComponent = art.getComponent(UITransform)) != null ? _art$getComponent : art.addComponent(UITransform);
          artTransform.setContentSize(width, height);
          var sprite = (_art$getComponent2 = art.getComponent(Sprite)) != null ? _art$getComponent2 : art.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.type = Sprite.Type.SIMPLE;
          sprite.spriteFrame = null;
          resources.load(spritePath, SpriteFrame, function (error, spriteFrame) {
            if (error || !spriteFrame) {
              return;
            }
            safeApplySpriteFrame(art, sprite, spriteFrame);
          });
          art.setSiblingIndex(0);
        };
        _proto.metaActionArtFor = function metaActionArtFor(fillColor) {
          return fillColor.equals(HULEBU_META_FLOW_PRIMARY) ? HULEBU_V3_UI_SPRITES.jadeTable.primaryButton : HULEBU_V3_UI_SPRITES.jadeTable.secondaryButton;
        };
        _proto.drawMetaFlowChildSurface = function drawMetaFlowChildSurface(root, name, x, y, width, height, layout, fillColor, strokeColor, radius) {
          if (radius === void 0) {
            radius = 12;
          }
          return this.drawRoundedPanel(root, name, scaleLayoutValue(x, layout.scale), scaleLayoutValue(y, layout.scale), scaleLayoutValue(width, layout.scale), scaleLayoutValue(height, layout.scale), scaleLayoutValue(radius, layout.scale), fillColor, strokeColor, scaleLayoutValue(2, layout.scale));
        };
        _proto.drawMetaFlowActionButton = function drawMetaFlowActionButton(root, name, text, x, y, width, height, handler, layout, fillColor, strokeColor, textColor, fontSize) {
          var _node$getComponent12;
          if (fontSize === void 0) {
            fontSize = 16;
          }
          var node = this.drawMetaFlowSurface(root, name, x, y, width, height, layout, fillColor, strokeColor, 16);
          var button = (_node$getComponent12 = node.getComponent(Button)) != null ? _node$getComponent12 : node.addComponent(Button);
          button.transition = Button.Transition.NONE;
          node.off(Button.EventType.CLICK);
          node.on(Button.EventType.CLICK, handler, this);
          this.metaFlowHitAreas.push({
            centerX: scaleLayoutValue(x, layout.scale),
            centerY: scaleLayoutValue(y, layout.scale),
            halfWidth: scaleLayoutValue(width / 2, layout.scale),
            halfHeight: scaleLayoutValue(height / 2, layout.scale),
            handler: handler
          });
          this.drawMetaFlowChildLabel(node, "Label", text, 0, 0, width - 24, height - 12, fontSize, textColor, layout);
          return node;
        };
        _proto.showMetaFlowNotice = function showMetaFlowNotice(notice) {
          var _this$latestLayout29,
            _this33 = this;
          var overlay = this.prepareFlowOverlay();
          var layout = (_this$latestLayout29 = this.latestLayout) != null ? _this$latestLayout29 : resolveHulebuRuntimeLayout();
          this.drawMetaFlowBackdrop(overlay, layout, true);
          this.drawMetaFlowSurface(overlay, "MetaNoticePanel", 195, 360, 332, 256, layout);
          this.applyMetaFlowArt(this.ensureChild(overlay, "MetaNoticePanel"), HULEBU_V3_UI_SPRITES.jadeTable.cardPanel, true);
          this.drawMetaFlowLabel(overlay, "MetaNoticeTitle", notice.title, 195, 300, 250, 30, 18, HULEBU_META_FLOW_TITLE, layout);
          this.drawMetaFlowLabel(overlay, "MetaNoticeBody", notice.body, 195, 350, 260, 74, 12, HULEBU_META_FLOW_BODY, layout);
          var confirm = this.drawMetaFlowActionButton(overlay, "MetaNoticeConfirm", notice.confirmText, 195, 458, 168, 48, function () {
            _this33.hideFlowOverlay();
            notice.onConfirm == null || notice.onConfirm();
          }, layout, notice.tone === "warning" ? HULEBU_META_FLOW_SOFT_CORAL : HULEBU_META_FLOW_PRIMARY, notice.tone === "warning" ? HULEBU_META_FLOW_SURFACE_STROKE : HULEBU_META_FLOW_PRIMARY, notice.tone === "warning" ? HULEBU_META_FLOW_ACCENT : HULEBU_META_FLOW_PRIMARY_TEXT, 14);
          this.applyMetaFlowArt(confirm, notice.tone === "warning" ? HULEBU_V3_UI_SPRITES.jadeTable.secondaryButton : HULEBU_V3_UI_SPRITES.jadeTable.primaryButton, true);
          if (notice.cancelText) {
            var cancel = this.drawMetaFlowActionButton(overlay, "MetaNoticeCancel", notice.cancelText, 195, 512, 168, 44, function () {
              _this33.hideFlowOverlay();
              notice.onCancel == null || notice.onCancel();
            }, layout, HULEBU_META_FLOW_SURFACE_FILL, HULEBU_META_FLOW_SURFACE_STROKE, HULEBU_META_FLOW_BODY, 13);
            this.applyMetaFlowArt(cancel, HULEBU_V3_UI_SPRITES.jadeTable.secondaryButton, true);
          }
        };
        _proto.drawMetaFlowChildLabel = function drawMetaFlowChildLabel(root, name, text, x, y, width, height, fontSize, color, layout) {
          var node = this.ensureChild(root, name);
          node.layer = root.layer;
          node.setPosition(new Vec3(scaleLayoutValue(x, layout.scale), scaleLayoutValue(y, layout.scale), 3));
          return this.configureMetaFlowLabel(node, text, width, height, fontSize, color, layout);
        };
        _proto.configureMetaFlowLabel = function configureMetaFlowLabel(node, text, width, height, fontSize, color, layout) {
          var _node$getComponent13, _node$getComponent14;
          var uiTransform = (_node$getComponent13 = node.getComponent(UITransform)) != null ? _node$getComponent13 : node.addComponent(UITransform);
          uiTransform.setContentSize(scaleLayoutValue(width, layout.scale), scaleLayoutValue(height, layout.scale));
          var label = (_node$getComponent14 = node.getComponent(Label)) != null ? _node$getComponent14 : node.addComponent(Label);
          label.string = text;
          label.fontSize = scaleLayoutValue(fontSize, layout.scale);
          label.lineHeight = scaleLayoutValue(fontSize + 5, layout.scale);
          label.horizontalAlign = Label.HorizontalAlign.CENTER;
          label.verticalAlign = Label.VerticalAlign.CENTER;
          label.overflow = Label.Overflow.SHRINK;
          label.color = color;
          return label;
        };
        _proto.ensureCanvasHost = function ensureCanvasHost() {
          var _this$node$getCompone, _this$node$getCompone2;
          var layout = resolveHulebuRuntimeLayout();
          var width = layout.width;
          var height = layout.height;
          var uiTransform = (_this$node$getCompone = this.node.getComponent(UITransform)) != null ? _this$node$getCompone : this.node.addComponent(UITransform);
          uiTransform.setContentSize(width, height);
          var canvas = (_this$node$getCompone2 = this.node.getComponent(Canvas)) != null ? _this$node$getCompone2 : this.node.addComponent(Canvas);
          canvas.alignCanvasWithScreen = true;
          canvas.cameraComponent = this.ensureRuntimeCamera(layout);
          return layout;
        };
        _proto.ensureRuntimeCamera = function ensureRuntimeCamera(layout) {
          var _cameraNode$getCompon;
          var cameraNode = this.ensureChild(this.node, RUNTIME_CAMERA_NAME);
          cameraNode.layer = this.node.layer;
          cameraNode.setPosition(new Vec3(0, 0, CAMERA_Z));

          // The authored scene ships a tiny overlay camera (orthoHeight 10) that also
          // renders the UI layer. Disable it so the runtime camera is the single UI
          // render/picking source and screen coordinates stay centered.
          var authoredCameraNode = this.node.getChildByName("Camera");
          if (authoredCameraNode) {
            authoredCameraNode.active = false;
          }
          var camera = (_cameraNode$getCompon = cameraNode.getComponent(Camera)) != null ? _cameraNode$getCompon : cameraNode.addComponent(Camera);
          camera.projection = Camera.ProjectionType.ORTHO;
          camera.orthoHeight = layout.backdropHeight / 2;
          camera.near = 1;
          camera.far = CAMERA_Z * 2;
          camera.clearFlags = Camera.ClearFlag.SOLID_COLOR;
          camera.clearColor = new Color(7, 18, 16, 255);
          camera.visibility = Layers.BitMask.ALL;
          return camera;
        };
        _proto.findComponent = function findComponent(nodeName, componentType) {
          var _target$getComponent;
          var target = this.node.getChildByName(nodeName);
          if (!target) {
            return null;
          }
          return (_target$getComponent = target.getComponent(componentType)) != null ? _target$getComponent : target.addComponent(componentType);
        };
        _proto.ensureVisualShell = function ensureVisualShell(layout, levelOrder) {
          if (levelOrder === void 0) {
            levelOrder = 1;
          }
          this.setGameplayPresentationVisible(true);
          var shellRoot = this.ensureChild(this.node, SHELL_ROOT_NAME);
          shellRoot.active = true;
          shellRoot.layer = this.node.layer;
          shellRoot.setSiblingIndex(0);
          var tableRect = this.resolveTableRect(layout);
          this.drawGreenTableFelt(shellRoot, layout);
          this.drawTopPlaques(shellRoot, layout, levelOrder, tableRect);
          var toolRoot = this.ensureToolOverlayRoot();
          this.drawCounterEntry(toolRoot, layout);
          this.drawRightToolButtons(toolRoot, layout, tableRect);
          this.drawExitButton(toolRoot, layout);
        };
        _proto.setGameplayPresentationVisible = function setGameplayPresentationVisible(visible) {
          var shellRoot = this.node.getChildByName(SHELL_ROOT_NAME);
          var toolRoot = this.node.getChildByName(TOOL_OVERLAY_ROOT_NAME);
          if (shellRoot) {
            shellRoot.active = visible;
          }
          if (toolRoot) {
            toolRoot.active = visible;
          }
          if (this.boardLayer) {
            this.boardLayer.node.active = visible;
          }
          if (this.slotLayer) {
            this.slotLayer.node.active = visible;
          }
          if (this.meldRiverLayer) {
            this.meldRiverLayer.node.active = visible;
          }
          if (this.comboBar) {
            this.comboBar.node.active = visible;
          }
          if (this.hud) {
            this.hud.node.active = false;
          }
        };
        _proto.resolveTableRect = function resolveTableRect(layout) {
          var zones = resolveHulebuPortraitZones(layout);
          var top = zones.tableTop;
          var bottom = zones.tableBottom;
          var height = Math.max(200, layout.height - top - bottom);
          var width = layout.width;
          return {
            centerX: Math.round(width / 2),
            centerY: Math.round(top + height / 2),
            width: width,
            height: height,
            top: top,
            bottom: bottom
          };
        };
        _proto.ensureToolOverlayRoot = function ensureToolOverlayRoot() {
          var toolRoot = this.ensureChild(this.node, TOOL_OVERLAY_ROOT_NAME);
          toolRoot.active = true;
          toolRoot.layer = this.node.layer;
          toolRoot.setSiblingIndex(this.node.children.length - 1);
          return toolRoot;
        };
        _proto.drawCounterEntry = function drawCounterEntry(root, layout) {
          var _target$getComponent2;
          var zones = resolveHulebuPortraitZones(layout);
          this.drawTopPlaque(root, "CounterPlaque", scaleLayoutValue(82, layout.scale), zones.topPlaqueY - scaleLayoutValue(58, layout.scale), 162, 52, "", layout);
          var target = root.getChildByName("CounterPlaque");
          if (!target) {
            return;
          }
          target.active = true;
          (_target$getComponent2 = target.getComponent(Button)) != null ? _target$getComponent2 : target.addComponent(Button);
          target.off(Node.EventType.TOUCH_END);
          target.off(Button.EventType.CLICK);
          target.on(Node.EventType.TOUCH_END, this.toggleTileCounterOverlay, this);
          target.setSiblingIndex(root.children.length - 1);
        };
        _proto.drawGreenTableFelt = function drawGreenTableFelt(root, layout) {
          var felt = this.drawRoundedPanel(root, "GreenTableFelt", layout.width / 2, layout.height / 2, layout.width, layout.height, 0, TABLE_FELT_FILL, TABLE_FELT_FILL, 0, layout);
          var rim = this.drawRoundedPanel(root, "TableRim", layout.width / 2, scaleLayoutValue(layout.cssHeight * 0.49, layout.scale), scaleLayoutValue(Math.min(360, layout.cssWidth - 18), layout.scale), scaleLayoutValue(layout.cssHeight * 0.76, layout.scale), scaleLayoutValue(34, layout.scale), new Color(45, 107, 83, 255), TABLE_RIM_FILL, scaleLayoutValue(8, layout.scale), layout);
          var lowerShade = this.drawRoundedPanel(root, "TableLowerShade", layout.width / 2, scaleLayoutValue(170, layout.scale), layout.width, scaleLayoutValue(260, layout.scale), 0, TABLE_FELT_SHADOW, TABLE_FELT_SHADOW, 0, layout);
          this.applySceneBackgroundSprite(root, layout, [felt, rim, lowerShade]);
        };
        _proto.drawTopPlaques = function drawTopPlaques(root, layout, levelOrder, tableRect) {
          var zones = resolveHulebuPortraitZones(layout);
          var y = zones.topPlaqueY;
          this.drawTopPlaque(root, "LevelPlaque", scaleLayoutValue(58, layout.scale), y, 108, 54, "\u5173\u5361\n" + this.formatLevelLabel(levelOrder), layout);
          this.drawTopPlaque(root, "ScorePlaque", scaleLayoutValue(166, layout.scale), y, 94, 52, "分数\n0", layout);
          this.drawTopPlaque(root, "ProgressPlaque", scaleLayoutValue(274, layout.scale), y, 112, 52, "余牌 42", layout);
        };
        _proto.applyShellHud = function applyShellHud(hud) {
          var _this$latestLayout30;
          var shellRoot = this.node.getChildByName(SHELL_ROOT_NAME);
          if (!(shellRoot != null && shellRoot.active)) {
            var _this$hud2;
            (_this$hud2 = this.hud) == null || _this$hud2.applyHud(hud);
            return;
          }
          this.updateScorePlaque(shellRoot, stripHudPrefix(hud.scoreText, "分"));
          this.updateProgressPlaque(shellRoot, hud.bossText ? hud.bossText : hud.boardRemainingText);
          var toolRoot = this.ensureToolOverlayRoot();
          this.drawCounterEntry(toolRoot, (_this$latestLayout30 = this.latestLayout) != null ? _this$latestLayout30 : resolveHulebuRuntimeLayout());
          this.updateCounterPlaque(toolRoot);
          this.drawTileCounterOverlay(toolRoot, hud);
          this.updateShellToolBadges(toolRoot, hud.toolText);
          this.drawTutorialGuide(toolRoot, this.latestSceneModel);
        };
        _proto.drawTutorialGuide = function drawTutorialGuide(root, sceneModel) {
          var _this$latestLayout31, _title$node$getCompon, _body$node$getCompone;
          var copy = this.resolveTutorialGuideCopy(sceneModel);
          var existing = root.getChildByName("TutorialGuidePanel");
          if (!copy || this.counterExpanded) {
            if (existing) {
              existing.active = false;
            }
            return;
          }
          var layout = (_this$latestLayout31 = this.latestLayout) != null ? _this$latestLayout31 : resolveHulebuRuntimeLayout();
          var zones = resolveHulebuPortraitZones(layout);
          var panel = this.drawRoundedPanel(root, "TutorialGuidePanel", scaleLayoutValue(82, layout.scale), zones.topPlaqueY - scaleLayoutValue(116, layout.scale), scaleLayoutValue(160, layout.scale), scaleLayoutValue(58, layout.scale), scaleLayoutValue(10, layout.scale), new Color(6, 66, 51, 244), new Color(231, 187, 91, 255), scaleLayoutValue(3, layout.scale), layout);
          panel.active = true;
          panel.setSiblingIndex(root.children.length - 1);
          var title = this.writeShellLabel(panel, "TutorialTitle", copy.title, scaleLayoutValue(10, layout.scale), new Color(250, 222, 154, 255), scaleLayoutValue(15, layout.scale));
          (_title$node$getCompon = title.node.getComponent(UITransform)) == null || _title$node$getCompon.setContentSize(scaleLayoutValue(146, layout.scale), scaleLayoutValue(18, layout.scale));
          var body = this.writeShellLabel(panel, "TutorialBody", copy.body, scaleLayoutValue(9, layout.scale), new Color(255, 248, 226, 255), -scaleLayoutValue(12, layout.scale));
          body.overflow = Label.Overflow.SHRINK;
          body.enableWrapText = true;
          (_body$node$getCompone = body.node.getComponent(UITransform)) == null || _body$node$getCompone.setContentSize(scaleLayoutValue(146, layout.scale), scaleLayoutValue(30, layout.scale));
        };
        _proto.resolveTutorialGuideCopy = function resolveTutorialGuideCopy(sceneModel) {
          if (!sceneModel || this.gamePhase !== "playing" || this.runProfile.mode !== "mainline" || this.currentDisplayLevelOrder < 1 || this.currentDisplayLevelOrder > HULEBU_TUTORIAL_LEVEL_COUNT) {
            return null;
          }
          var levelOrder = this.currentDisplayLevelOrder;
          var occupiedSlots = sceneModel.slotNodes.filter(function (slot) {
            return slot.occupied;
          }).length;
          var availableCombos = new Set(sceneModel.comboControls.filter(function (control) {
            return control.interactable;
          }).map(function (control) {
            return control.combo;
          }));
          var title = "\u65B0\u624B " + levelOrder + "/" + HULEBU_TUTORIAL_LEVEL_COUNT + " \xB7 " + HULEBU_TUTORIAL_TITLES[levelOrder - 1];
          if (this.runStateMachine.phase === "playing.discardChoosing") {
            return {
              title: "打入牌河",
              body: "点击下方金色描边的槽内牌，移出误选牌并腾出位置。"
            };
          }
          if (levelOrder === 1) {
            return {
              title: title,
              body: availableCombos.has("peng") ? "三张相同牌已经凑齐，点击下方发光的“碰”。" : occupiedSlots === 0 ? "先点击亮起的正面牌；牌背和被压住的牌暂时不能选。" : "\u69FD\u4F4D\u5DF2\u6709 " + occupiedSlots + "/3 \u5F20\uFF0C\u7EE7\u7EED\u627E\u76F8\u540C\u724C\uFF0C\u518D\u624B\u52A8\u70B9\u201C\u78B0\u201D\u3002"
            };
          }
          if (levelOrder === 2) {
            return {
              title: title,
              body: availableCombos.has("chi") ? "同花色连续三张已经凑齐，点击下方发光的“吃”。" : "\u9009\u62E9\u540C\u82B1\u8272\u7684\u8FDE\u7EED\u70B9\u6570\uFF0C\u5F53\u524D\u69FD\u4F4D " + occupiedSlots + "/3 \u5F20\u3002"
            };
          }
          if (levelOrder === 3) {
            return {
              title: title,
              body: availableCombos.has("gang") ? "四张相同牌已齐，点击“杠”获得更高收益。" : availableCombos.has("peng") ? "已经可以碰，但先别点；再找第 4 张相同牌完成“杠”。" : occupiedSlots >= 4 ? "槽位快满时，点右侧“河牌”，再点槽内牌移入牌河。" : "\u7EE7\u7EED\u6536\u96C6\u56DB\u5F20\u76F8\u540C\u724C\uFF0C\u5F53\u524D\u69FD\u4F4D " + occupiedSlots + "/4 \u5F20\u3002"
            };
          }
          if (levelOrder === 4) {
            return {
              title: title,
              body: availableCombos.size > 1 ? "多个动作已点亮，先选动作；同类多组会在按钮上方出现。" : "观察槽位和发光动作，吃、碰同时可用时选择更合适的一组。"
            };
          }
          return {
            title: title,
            body: occupiedSlots >= 6 ? "槽位快满了：优先执行发光组合，必要时使用洗牌或撤回。" : "留意 8 格槽位，先消除再补牌，不要让无关孤张占满。"
          };
        };
        _proto.hideTutorialGuide = function hideTutorialGuide() {
          var _this$node$getChildBy;
          var panel = (_this$node$getChildBy = this.node.getChildByName(TOOL_OVERLAY_ROOT_NAME)) == null ? void 0 : _this$node$getChildBy.getChildByName("TutorialGuidePanel");
          if (panel) {
            panel.active = false;
          }
        };
        _proto.toggleTileCounterOverlay = function toggleTileCounterOverlay() {
          var now = Date.now();
          if (now - this.lastCounterToggleAt < 100) {
            return;
          }
          this.lastCounterToggleAt = now;
          this.counterExpanded = !this.counterExpanded;
          if (this.latestSceneModel) {
            this.applyShellHud(this.latestSceneModel.hud);
          }
        };
        _proto.bindCounterInputEvents = function bindCounterInputEvents() {
          input.on(Input.EventType.TOUCH_END, this.counterTouchEndHandler, this);
          input.on(Input.EventType.MOUSE_UP, this.counterMouseUpHandler, this);
        };
        _proto.unbindCounterInputEvents = function unbindCounterInputEvents() {
          input.off(Input.EventType.TOUCH_END, this.counterTouchEndHandler, this);
          input.off(Input.EventType.MOUSE_UP, this.counterMouseUpHandler, this);
        };
        _proto.handleCounterInputEnd = function handleCounterInputEnd(pointer) {
          var _this$latestLayout32;
          var layout = (_this$latestLayout32 = this.latestLayout) != null ? _this$latestLayout32 : resolveHulebuRuntimeLayout();
          var centerX = scaleLayoutValue(82, layout.scale);
          var centerY = resolveHulebuPortraitZones(layout).topPlaqueY - scaleLayoutValue(58, layout.scale);
          if (Math.abs(pointer.x - centerX) > scaleLayoutValue(81, layout.scale) || Math.abs(pointer.y - centerY) > scaleLayoutValue(26, layout.scale)) {
            return;
          }
          this.toggleTileCounterOverlay();
        };
        _proto.drawTileCounterOverlay = function drawTileCounterOverlay(root, hud) {
          var _this$latestLayout33,
            _panel$getComponent,
            _panel$getComponent2,
            _this34 = this;
          var layout = (_this$latestLayout33 = this.latestLayout) != null ? _this$latestLayout33 : resolveHulebuRuntimeLayout();
          var position = this.resolveTileCounterOverlayPosition(layout);
          var panel = this.drawRoundedPanel(root, "CounterExpandedPanel", position.x, position.y, scaleLayoutValue(342, layout.scale), scaleLayoutValue(238, layout.scale), scaleLayoutValue(16, layout.scale), new Color(7, 64, 50, 248), PLAQUE_STROKE, scaleLayoutValue(3, layout.scale), layout);
          panel.active = this.counterExpanded;
          panel.setSiblingIndex(root.children.length - 1);
          (_panel$getComponent = panel.getComponent(BlockInputEvents)) != null ? _panel$getComponent : panel.addComponent(BlockInputEvents);
          (_panel$getComponent2 = panel.getComponent(Button)) != null ? _panel$getComponent2 : panel.addComponent(Button);
          panel.off(Node.EventType.TOUCH_END);
          panel.off(Button.EventType.CLICK);
          panel.on(Node.EventType.TOUCH_END, this.toggleTileCounterOverlay, this);
          this.applyOverlayPanelSprite(panel, layout, 342, 238, HULEBU_V3_UI_SPRITES.hud.counterPanel);
          this.writeShellLabel(panel, "Title", "记牌器", scaleLayoutValue(14, layout.scale), new Color(250, 226, 171, 255), scaleLayoutValue(98, layout.scale));
          hud.tileCounter.suits.forEach(function (suit, suitIndex) {
            var _label$node$getCompon;
            var rowY = scaleLayoutValue(62 - suitIndex * 44, layout.scale);
            var label = _this34.writeShellLabel(panel, "SuitLabel_" + suit.suit, suit.label, scaleLayoutValue(12, layout.scale), new Color(250, 226, 171, 255));
            label.node.setPosition(new Vec3(-scaleLayoutValue(162, layout.scale), rowY, 1));
            var labelTransform = (_label$node$getCompon = label.node.getComponent(UITransform)) != null ? _label$node$getCompon : label.node.addComponent(UITransform);
            labelTransform.setContentSize(scaleLayoutValue(42, layout.scale), scaleLayoutValue(30, layout.scale));
            suit.tiles.forEach(function (tile, tileIndex) {
              _this34.drawCounterTileCell(panel, tile, tileIndex, rowY, layout);
            });
          });
        };
        _proto.resolveTileCounterOverlayPosition = function resolveTileCounterOverlayPosition(layout) {
          var zones = resolveHulebuPortraitZones(layout);
          var panelHalfWidth = scaleLayoutValue(171, layout.scale);
          var panelHalfHeight = scaleLayoutValue(119, layout.scale);
          var counterCenterY = zones.topPlaqueY - scaleLayoutValue(58, layout.scale);
          return {
            x: panelHalfWidth + scaleLayoutValue(4, layout.scale),
            y: counterCenterY - scaleLayoutValue(34, layout.scale) - panelHalfHeight
          };
        };
        _proto.drawCounterTileCell = function drawCounterTileCell(panel, tile, tileIndex, rowY, layout) {
          var _cell$getComponent, _cell$getComponent2, _artNode$getComponent3, _artNode$getComponent4, _countLabel$node$getC;
          var cell = this.ensureChild(panel, "CounterTile_" + tile.prefabKey);
          cell.setPosition(new Vec3(-scaleLayoutValue(122, layout.scale) + tileIndex * scaleLayoutValue(31, layout.scale), rowY, 1));
          var cellTransform = (_cell$getComponent = cell.getComponent(UITransform)) != null ? _cell$getComponent : cell.addComponent(UITransform);
          cellTransform.setContentSize(scaleLayoutValue(25, layout.scale), scaleLayoutValue(38, layout.scale));
          (_cell$getComponent2 = cell.getComponent(Graphics)) == null || _cell$getComponent2.clear();
          cell.active = true;
          cell.layer = panel.layer;
          var artNode = this.ensureChild(cell, "Art");
          artNode.layer = cell.layer;
          artNode.setPosition(new Vec3(0, scaleLayoutValue(3, layout.scale), 1));
          var artTransform = (_artNode$getComponent3 = artNode.getComponent(UITransform)) != null ? _artNode$getComponent3 : artNode.addComponent(UITransform);
          artTransform.setContentSize(scaleLayoutValue(21, layout.scale), scaleLayoutValue(27, layout.scale));
          var sprite = (_artNode$getComponent4 = artNode.getComponent(Sprite)) != null ? _artNode$getComponent4 : artNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          artNode.active = false;
          this.tileSpriteCatalog.loadTileSpriteFrame(tile.prefabKey, function (spriteFrame) {
            if (!spriteFrame) {
              artNode.active = false;
              return;
            }
            if (!safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
              return;
            }
            artNode.active = true;
          });
          var countLabel = this.writeShellLabel(cell, "Count", String(tile.count), scaleLayoutValue(10, layout.scale), tile.count > 0 ? new Color(255, 239, 194, 255) : new Color(166, 158, 139, 255), -scaleLayoutValue(14, layout.scale));
          var countTransform = (_countLabel$node$getC = countLabel.node.getComponent(UITransform)) != null ? _countLabel$node$getC : countLabel.node.addComponent(UITransform);
          countTransform.setContentSize(scaleLayoutValue(24, layout.scale), scaleLayoutValue(12, layout.scale));
          countLabel.node.setSiblingIndex(cell.children.length - 1);
        };
        _proto.updateShellPlaqueText = function updateShellPlaqueText(root, plaqueName, text, fontSize) {
          var _this$latestLayout34;
          if (fontSize === void 0) {
            fontSize = 15;
          }
          var plaque = root.getChildByName(plaqueName);
          if (!plaque) {
            return;
          }
          var layout = (_this$latestLayout34 = this.latestLayout) != null ? _this$latestLayout34 : resolveHulebuRuntimeLayout();
          this.writeShellLabel(plaque, "Label", text, scaleLayoutValue(fontSize, layout.scale), PLAQUE_TEXT);
        };
        _proto.updateScorePlaque = function updateScorePlaque(root, value) {
          var _this$latestLayout35;
          var plaque = root.getChildByName("ScorePlaque");
          if (!plaque) {
            return;
          }
          var layout = (_this$latestLayout35 = this.latestLayout) != null ? _this$latestLayout35 : resolveHulebuRuntimeLayout();
          this.drawScorePlaqueValue(plaque, value, layout);
        };
        _proto.updateProgressPlaque = function updateProgressPlaque(root, value) {
          var _this$latestLayout36;
          var plaque = root.getChildByName("ProgressPlaque");
          if (!plaque) {
            return;
          }
          var layout = (_this$latestLayout36 = this.latestLayout) != null ? _this$latestLayout36 : resolveHulebuRuntimeLayout();
          this.drawProgressPlaqueValue(plaque, value, layout);
        };
        _proto.updateCounterPlaque = function updateCounterPlaque(root) {
          var _this$latestLayout37;
          var plaque = root.getChildByName("CounterPlaque");
          if (!plaque) {
            return;
          }
          var layout = (_this$latestLayout37 = this.latestLayout) != null ? _this$latestLayout37 : resolveHulebuRuntimeLayout();
          this.drawCounterPlaqueValue(plaque, layout);
        };
        _proto.updateShellToolBadges = function updateShellToolBadges(root, toolText) {
          var counts = parseToolCounts(toolText);
          this.updateShellToolBadge(root, "ToolButton_Wash", counts.wash);
          this.updateShellToolBadge(root, "ToolButton_Undo", counts.undo);
          this.updateShellToolBadge(root, "ToolButton_Hint", counts.discard);
        };
        _proto.updateShellToolBadge = function updateShellToolBadge(root, toolName, count) {
          var _this$latestLayout38;
          if (count === null) {
            return;
          }
          var button = root.getChildByName(toolName);
          var badgeBack = button == null ? void 0 : button.getChildByName("BadgeBack");
          if (!badgeBack) {
            return;
          }
          var layout = (_this$latestLayout38 = this.latestLayout) != null ? _this$latestLayout38 : resolveHulebuRuntimeLayout();
          this.writeShellLabel(badgeBack, "Label", count, scaleLayoutValue(11, layout.scale), new Color(255, 248, 225, 255));
        };
        _proto.formatLevelLabel = function formatLevelLabel(levelOrder) {
          var chapter = Math.floor((levelOrder - 1) / 10) + 1;
          var stage = (levelOrder - 1) % 10 + 1;
          return chapter + "-" + stage;
        };
        _proto.drawTopPlaque = function drawTopPlaque(root, name, x, y, width, height, text, layout) {
          var node = this.drawRoundedPanel(root, name, x, y, scaleLayoutValue(width, layout.scale), scaleLayoutValue(height, layout.scale), scaleLayoutValue(12, layout.scale), PLAQUE_FILL, PLAQUE_STROKE, scaleLayoutValue(3, layout.scale), layout);
          this.applyTopPlaqueSprite(node, name);
          if (name === "LevelPlaque") {
            this.drawLevelPlaqueValue(node, text, layout);
          } else if (name === "ScorePlaque") {
            this.drawScorePlaqueValue(node, "0", layout);
          } else if (name === "ProgressPlaque") {
            this.drawProgressPlaqueValue(node, text, layout);
          } else if (name === "CounterPlaque") {
            this.drawCounterPlaqueValue(node, layout);
          } else {
            this.writeShellLabel(node, "Label", text, scaleLayoutValue(15, layout.scale), PLAQUE_TEXT);
          }
        };
        _proto.drawLevelPlaqueValue = function drawLevelPlaqueValue(plaque, value, layout) {
          var face = this.drawRoundedPanel(plaque, "DynamicLevelFace", 0, 0, scaleLayoutValue(82, layout.scale), scaleLayoutValue(38, layout.scale), scaleLayoutValue(12, layout.scale), new Color(6, 63, 48, 255), new Color(6, 63, 48, 255), 0);
          face.setSiblingIndex(plaque.children.length - 1);
          this.writeShellLabel(face, "Value", value, scaleLayoutValue(14, layout.scale), new Color(250, 226, 171, 255));
        };
        _proto.drawScorePlaqueValue = function drawScorePlaqueValue(plaque, value, layout) {
          var oldMask = plaque.getChildByName("DynamicScoreMask");
          oldMask == null || oldMask.destroy();
          var face = this.drawRoundedPanel(plaque, "DynamicScoreFace", 0, 0, scaleLayoutValue(70, layout.scale), scaleLayoutValue(38, layout.scale), scaleLayoutValue(9, layout.scale), new Color(241, 224, 188, 255), new Color(241, 224, 188, 255), 0);
          face.setSiblingIndex(plaque.children.length - 1);
          this.writeShellLabel(face, "Title", "分数", scaleLayoutValue(10, layout.scale), PLAQUE_TEXT, scaleLayoutValue(10, layout.scale));
          this.writeShellLabel(face, "DynamicScoreValue", value, scaleLayoutValue(17, layout.scale), new Color(18, 86, 65, 255), -scaleLayoutValue(9, layout.scale)).node.setSiblingIndex(face.children.length - 1);
        };
        _proto.drawProgressPlaqueValue = function drawProgressPlaqueValue(plaque, value, layout) {
          var face = this.drawRoundedPanel(plaque, "DynamicProgressFace", 0, 0, scaleLayoutValue(92, layout.scale), scaleLayoutValue(36, layout.scale), scaleLayoutValue(9, layout.scale), new Color(8, 68, 52, 255), new Color(202, 156, 73, 255), scaleLayoutValue(1, layout.scale));
          face.setSiblingIndex(plaque.children.length - 1);
          this.writeShellLabel(face, "Value", value, scaleLayoutValue(14, layout.scale), new Color(250, 226, 171, 255));
        };
        _proto.drawCounterPlaqueValue = function drawCounterPlaqueValue(plaque, layout) {
          var mask = this.drawRoundedPanel(plaque, "DynamicCounterMask", 0, 0, scaleLayoutValue(144, layout.scale), scaleLayoutValue(38, layout.scale), scaleLayoutValue(8, layout.scale), new Color(8, 68, 52, 255), new Color(202, 156, 73, 255), scaleLayoutValue(1, layout.scale));
          mask.setSiblingIndex(plaque.children.length - 1);
          this.writeShellLabel(mask, "Value", "记牌器", scaleLayoutValue(17, layout.scale), new Color(250, 226, 171, 255)).node.setSiblingIndex(mask.children.length - 1);
        };
        _proto.drawRightToolButtons = function drawRightToolButtons(root, layout, tableRect) {
          var _this35 = this;
          var x = tableRect.centerX + tableRect.width / 2 - scaleLayoutValue(30, layout.scale);
          var toolSpacing = scaleLayoutValue(68, layout.scale);
          var tools = [{
            name: "ToolButton_Wash",
            label: "洗牌",
            count: "3",
            offset: 1,
            handler: function handler() {
              return _this35.useShuffleTool();
            }
          }, {
            name: "ToolButton_Undo",
            label: "撤回",
            count: "3",
            offset: 0,
            handler: function handler() {
              return _this35.useUndoTool();
            }
          }, {
            name: "ToolButton_Hint",
            label: "弃牌",
            count: "3",
            offset: -1,
            handler: function handler() {
              return _this35.startDiscardSelection();
            }
          }];
          tools.forEach(function (tool) {
            _this35.drawToolButton(root, tool.name, x, tableRect.centerY + tool.offset * toolSpacing, tool.label, tool.count, tool.handler, layout);
          });
        };
        _proto.drawExitButton = function drawExitButton(root, layout) {
          var _node$getComponent15;
          var node = this.drawRoundedPanel(root, "ExitButton", layout.width - scaleLayoutValue(18, layout.scale), resolveHulebuPortraitZones(layout).topPlaqueY, scaleLayoutValue(32, layout.scale), scaleLayoutValue(32, layout.scale), scaleLayoutValue(16, layout.scale), new Color(8, 68, 52, 245), new Color(202, 156, 73, 255), scaleLayoutValue(2, layout.scale), layout);
          (_node$getComponent15 = node.getComponent(Button)) != null ? _node$getComponent15 : node.addComponent(Button);
          node.off(Node.EventType.TOUCH_END);
          node.on(Node.EventType.TOUCH_END, this.returnToLobby, this);
          this.writeShellLabel(node, "Label", "×", scaleLayoutValue(22, layout.scale), new Color(250, 226, 171, 255));
          node.setSiblingIndex(root.children.length - 1);
        };
        _proto.drawToolButton = function drawToolButton(root, name, x, y, label, count, handler, layout) {
          var node = this.drawRoundedPanel(root, name, x, y, scaleLayoutValue(46, layout.scale), scaleLayoutValue(56, layout.scale), scaleLayoutValue(16, layout.scale), TOOL_FILL, PLAQUE_STROKE, scaleLayoutValue(3, layout.scale), layout);
          node.setSiblingIndex(root.children.length - 1);
          if (handler) {
            var _node$getComponent16;
            (_node$getComponent16 = node.getComponent(Button)) != null ? _node$getComponent16 : node.addComponent(Button);
            node.off(Node.EventType.TOUCH_END);
            node.off(Button.EventType.CLICK);
            node.on(Node.EventType.TOUCH_END, handler, this);
            node.on(Button.EventType.CLICK, handler, this);
          }
          var labelNode = this.writeShellLabel(node, "Label", label, scaleLayoutValue(12, layout.scale), new Color(255, 246, 216, 255), -8).node;
          if (name === "ToolButton_Hint") {
            this.writeShellLabel(node, "HelperLabel", "救场", scaleLayoutValue(8, layout.scale), new Color(250, 219, 156, 255), 10);
          }
          this.applyToolButtonSprite(node, name, layout, labelNode);
          var badge = this.ensureChild(node, "Badge");
          badge.setPosition(new Vec3(scaleLayoutValue(20, layout.scale), -scaleLayoutValue(21, layout.scale), 0));
          this.drawRoundedPanel(node, "BadgeBack", badge.position.x, badge.position.y, scaleLayoutValue(18, layout.scale), scaleLayoutValue(18, layout.scale), scaleLayoutValue(9, layout.scale), new Color(174, 50, 44, 255), PLAQUE_FILL, scaleLayoutValue(2, layout.scale));
          this.writeShellLabel(node.getChildByName("BadgeBack"), "Label", count, scaleLayoutValue(11, layout.scale), new Color(255, 248, 225, 255));
        };
        _proto.applyToolButtonSprite = function applyToolButtonSprite(node, name, layout, labelNode) {
          var _artNode$getComponent5, _artNode$getComponent6;
          var spritePath = TOOL_BUTTON_SPRITES[name];
          if (!spritePath) {
            return;
          }
          var artNode = this.ensureChild(node, "ToolArt");
          artNode.layer = node.layer;
          artNode.setPosition(new Vec3(0, scaleLayoutValue(2, layout.scale), 1));
          var uiTransform = (_artNode$getComponent5 = artNode.getComponent(UITransform)) != null ? _artNode$getComponent5 : artNode.addComponent(UITransform);
          uiTransform.setContentSize(scaleLayoutValue(54, layout.scale), scaleLayoutValue(54, layout.scale));
          var sprite = (_artNode$getComponent6 = artNode.getComponent(Sprite)) != null ? _artNode$getComponent6 : artNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          artNode.active = false;
          labelNode.active = true;
          resources.load(spritePath, SpriteFrame, function (error, spriteFrame) {
            if (error || !spriteFrame) {
              artNode.active = false;
              labelNode.active = true;
              return;
            }
            if (!safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
              return;
            }
            artNode.active = true;
            labelNode.active = false;
          });
        };
        _proto.applySceneBackgroundSprite = function applySceneBackgroundSprite(root, layout, fallbackNodes) {
          var _artNode$getComponent7, _artNode$getComponent8;
          var artNode = this.ensureChild(root, "SceneBackgroundArt");
          artNode.layer = root.layer;
          artNode.setPosition(new Vec3(0, 0, 0));
          artNode.setSiblingIndex(0);
          var uiTransform = (_artNode$getComponent7 = artNode.getComponent(UITransform)) != null ? _artNode$getComponent7 : artNode.addComponent(UITransform);
          uiTransform.setContentSize(layout.width, layout.height);
          var sprite = (_artNode$getComponent8 = artNode.getComponent(Sprite)) != null ? _artNode$getComponent8 : artNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          artNode.active = false;
          fallbackNodes.forEach(function (node) {
            node.active = true;
          });
          resources.load(HULEBU_SCENE_BACKGROUND_SPRITE, SpriteFrame, function (error, spriteFrame) {
            if (error || !spriteFrame) {
              artNode.active = false;
              fallbackNodes.forEach(function (node) {
                node.active = true;
              });
              return;
            }
            if (!safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
              return;
            }
            artNode.active = true;
            artNode.setSiblingIndex(0);
            fallbackNodes.forEach(function (node) {
              node.active = false;
            });
          });
        };
        _proto.applyOverlayPanelSprite = function applyOverlayPanelSprite(node, layout, width, height, spritePath) {
          var _artNode$getComponent9, _artNode$getComponent10;
          var artNode = this.ensureChild(node, "OverlayPanelArt");
          artNode.layer = node.layer;
          artNode.setPosition(new Vec3(0, 0, 1));
          var uiTransform = (_artNode$getComponent9 = artNode.getComponent(UITransform)) != null ? _artNode$getComponent9 : artNode.addComponent(UITransform);
          uiTransform.setContentSize(scaleLayoutValue(width, layout.scale), scaleLayoutValue(height, layout.scale));
          var sprite = (_artNode$getComponent10 = artNode.getComponent(Sprite)) != null ? _artNode$getComponent10 : artNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          artNode.active = false;
          resources.load(spritePath, SpriteFrame, function (error, spriteFrame) {
            var _node$getComponent17;
            if (error || !spriteFrame) {
              artNode.active = false;
              return;
            }
            if (!safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
              return;
            }
            (_node$getComponent17 = node.getComponent(Graphics)) == null || _node$getComponent17.clear();
            artNode.active = true;
          });
        };
        _proto.applyTopPlaqueSprite = function applyTopPlaqueSprite(node, name) {
          var _artNode$getComponent11, _nodeTransform$width, _nodeTransform$height, _artNode$getComponent12;
          var spritePath = TOP_PLAQUE_SPRITES[name];
          if (!spritePath) {
            return;
          }
          var artNode = this.ensureChild(node, "PlaqueArt");
          artNode.layer = node.layer;
          artNode.setPosition(new Vec3(0, 0, 1));
          var uiTransform = (_artNode$getComponent11 = artNode.getComponent(UITransform)) != null ? _artNode$getComponent11 : artNode.addComponent(UITransform);
          var nodeTransform = node.getComponent(UITransform);
          uiTransform.setContentSize((_nodeTransform$width = nodeTransform == null ? void 0 : nodeTransform.width) != null ? _nodeTransform$width : 0, (_nodeTransform$height = nodeTransform == null ? void 0 : nodeTransform.height) != null ? _nodeTransform$height : 0);
          var sprite = (_artNode$getComponent12 = artNode.getComponent(Sprite)) != null ? _artNode$getComponent12 : artNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          artNode.active = false;
          resources.load(spritePath, SpriteFrame, function (error, spriteFrame) {
            var _node$getComponent18;
            if (error || !spriteFrame) {
              artNode.active = false;
              return;
            }
            if (!safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
              return;
            }
            (_node$getComponent18 = node.getComponent(Graphics)) == null || _node$getComponent18.clear();
            artNode.active = true;
            artNode.setSiblingIndex(0);
          });
        };
        _proto.applyRewardCardSprite = function applyRewardCardSprite(node, rewardId) {
          var _artNode$getComponent13, _buttonTransform$widt, _buttonTransform$heig, _artNode$getComponent14;
          var spritePath = REWARD_CARD_SPRITES[rewardId];
          if (!spritePath) {
            return;
          }
          var artNode = this.ensureChild(node, "RewardCardArt");
          artNode.layer = node.layer;
          artNode.setPosition(new Vec3(0, 0, 1));
          var uiTransform = (_artNode$getComponent13 = artNode.getComponent(UITransform)) != null ? _artNode$getComponent13 : artNode.addComponent(UITransform);
          var buttonTransform = node.getComponent(UITransform);
          uiTransform.setContentSize((_buttonTransform$widt = buttonTransform == null ? void 0 : buttonTransform.width) != null ? _buttonTransform$widt : 0, (_buttonTransform$heig = buttonTransform == null ? void 0 : buttonTransform.height) != null ? _buttonTransform$heig : 0);
          var sprite = (_artNode$getComponent14 = artNode.getComponent(Sprite)) != null ? _artNode$getComponent14 : artNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          artNode.active = false;
          var labelNode = node.getChildByName("Label");
          var metaNode = node.getChildByName("MetaLabel");
          resources.load(spritePath, SpriteFrame, function (error, spriteFrame) {
            if (error || !spriteFrame) {
              artNode.active = false;
              if (labelNode) {
                labelNode.active = true;
              }
              if (metaNode) {
                metaNode.active = true;
              }
              return;
            }
            if (!safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
              return;
            }
            artNode.active = true;
            if (labelNode) {
              labelNode.active = false;
            }
            if (metaNode) {
              metaNode.active = false;
            }
          });
        };
        _proto.drawSlotTray = function drawSlotTray(root, layout) {
          this.drawRoundedPanel(root, "SlotTray", layout.width / 2, scaleLayoutValue(Math.max(92, layout.cssHeight * 0.15), layout.scale), scaleLayoutValue(Math.min(362, layout.cssWidth - 28), layout.scale), scaleLayoutValue(86, layout.scale), scaleLayoutValue(18, layout.scale), WOOD_FILL, WOOD_STROKE, scaleLayoutValue(5, layout.scale), layout);
        };
        _proto.drawRoundedPanel = function drawRoundedPanel(root, name, x, y, width, height, radius, fillColor, strokeColor, lineWidth, layout) {
          var _node$getComponent19, _node$getComponent20;
          var node = this.ensureChild(root, name);
          node.layer = root.layer;
          node.setPosition(new Vec3(layout ? centerLayoutX(x, layout) : Math.round(x), layout ? centerLayoutY(y, layout) : Math.round(y), 0));
          var uiTransform = (_node$getComponent19 = node.getComponent(UITransform)) != null ? _node$getComponent19 : node.addComponent(UITransform);
          uiTransform.setContentSize(width, height);
          var graphics = (_node$getComponent20 = node.getComponent(Graphics)) != null ? _node$getComponent20 : node.addComponent(Graphics);
          graphics.clear();
          graphics.fillColor = fillColor;
          graphics.strokeColor = strokeColor;
          graphics.lineWidth = lineWidth;
          graphics.roundRect(-width / 2, -height / 2, width, height, radius);
          graphics.fill();
          if (lineWidth > 0) {
            graphics.stroke();
          }
          return node;
        };
        _proto.writeShellLabel = function writeShellLabel(node, name, text, fontSize, color, yOffset) {
          var _labelNode$getCompone5, _parentTransform$widt, _parentTransform$heig, _labelNode$getCompone6;
          if (yOffset === void 0) {
            yOffset = 0;
          }
          var labelNode = this.ensureChild(node, name);
          labelNode.layer = node.layer;
          labelNode.setPosition(new Vec3(0, yOffset, 0));
          var parentTransform = node.getComponent(UITransform);
          var labelTransform = (_labelNode$getCompone5 = labelNode.getComponent(UITransform)) != null ? _labelNode$getCompone5 : labelNode.addComponent(UITransform);
          labelTransform.setContentSize((_parentTransform$widt = parentTransform == null ? void 0 : parentTransform.width) != null ? _parentTransform$widt : 80, (_parentTransform$heig = parentTransform == null ? void 0 : parentTransform.height) != null ? _parentTransform$heig : 30);
          var label = (_labelNode$getCompone6 = labelNode.getComponent(Label)) != null ? _labelNode$getCompone6 : labelNode.addComponent(Label);
          label.string = text;
          label.fontSize = fontSize;
          label.lineHeight = Math.round(fontSize * 1.18);
          label.horizontalAlign = Label.HorizontalAlign.CENTER;
          label.verticalAlign = Label.VerticalAlign.CENTER;
          label.color = color;
          return label;
        };
        _proto.ensureChild = function ensureChild(parent, name) {
          var existing = parent.getChildByName(name);
          if (existing) {
            return existing;
          }
          var node = new Node(name);
          node.layer = parent.layer;
          parent.addChild(node);
          return node;
        };
        return GameSceneController;
      }(Component), (_descriptor = _applyDecoratedDescriptor(_class2.prototype, "boardLayer", [_dec2], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor2 = _applyDecoratedDescriptor(_class2.prototype, "slotLayer", [_dec3], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor3 = _applyDecoratedDescriptor(_class2.prototype, "comboBar", [_dec4], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor4 = _applyDecoratedDescriptor(_class2.prototype, "meldRiverLayer", [_dec5], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor5 = _applyDecoratedDescriptor(_class2.prototype, "hud", [_dec6], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor6 = _applyDecoratedDescriptor(_class2.prototype, "rewardOverlay", [_dec7], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor7 = _applyDecoratedDescriptor(_class2.prototype, "autoLoadSampleScene", [property], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return true;
        }
      }), _descriptor8 = _applyDecoratedDescriptor(_class2.prototype, "loadConfiguredLevelOnStart", [property], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return true;
        }
      })), _class2)) || _class));
      function cloneRunRewardState(state) {
        var _state$reserveBonus, _state$shieldBonus, _state$firstProtect, _state$startingCoins, _state$toolBonus$shuf, _state$toolBonus, _state$toolBonus$undo, _state$toolBonus2, _state$toolBonus$disc, _state$toolBonus3, _state$toolBonus$visi, _state$toolBonus4, _state$scoreBonus$hu, _state$scoreBonus, _state$scoreBonus$gan, _state$scoreBonus2, _state$scoreBonus$pen, _state$scoreBonus3, _state$scoreBonus$chi, _state$scoreBonus4, _state$scoreBonus$bug, _state$scoreBonus5, _state$pickedRewards;
        return {
          reserveBonus: (_state$reserveBonus = state == null ? void 0 : state.reserveBonus) != null ? _state$reserveBonus : 0,
          shieldBonus: (_state$shieldBonus = state == null ? void 0 : state.shieldBonus) != null ? _state$shieldBonus : 0,
          firstProtect: (_state$firstProtect = state == null ? void 0 : state.firstProtect) != null ? _state$firstProtect : false,
          startingCoins: (_state$startingCoins = state == null ? void 0 : state.startingCoins) != null ? _state$startingCoins : 0,
          toolBonus: {
            shuffle: (_state$toolBonus$shuf = state == null || (_state$toolBonus = state.toolBonus) == null ? void 0 : _state$toolBonus.shuffle) != null ? _state$toolBonus$shuf : 0,
            undo: (_state$toolBonus$undo = state == null || (_state$toolBonus2 = state.toolBonus) == null ? void 0 : _state$toolBonus2.undo) != null ? _state$toolBonus$undo : 0,
            discard: (_state$toolBonus$disc = state == null || (_state$toolBonus3 = state.toolBonus) == null ? void 0 : _state$toolBonus3.discard) != null ? _state$toolBonus$disc : 0,
            vision: (_state$toolBonus$visi = state == null || (_state$toolBonus4 = state.toolBonus) == null ? void 0 : _state$toolBonus4.vision) != null ? _state$toolBonus$visi : 0
          },
          scoreBonus: {
            hu: (_state$scoreBonus$hu = state == null || (_state$scoreBonus = state.scoreBonus) == null ? void 0 : _state$scoreBonus.hu) != null ? _state$scoreBonus$hu : 0,
            gang: (_state$scoreBonus$gan = state == null || (_state$scoreBonus2 = state.scoreBonus) == null ? void 0 : _state$scoreBonus2.gang) != null ? _state$scoreBonus$gan : 0,
            peng: (_state$scoreBonus$pen = state == null || (_state$scoreBonus3 = state.scoreBonus) == null ? void 0 : _state$scoreBonus3.peng) != null ? _state$scoreBonus$pen : 0,
            chi: (_state$scoreBonus$chi = state == null || (_state$scoreBonus4 = state.scoreBonus) == null ? void 0 : _state$scoreBonus4.chi) != null ? _state$scoreBonus$chi : 0,
            bugang: (_state$scoreBonus$bug = state == null || (_state$scoreBonus5 = state.scoreBonus) == null ? void 0 : _state$scoreBonus5.bugang) != null ? _state$scoreBonus$bug : 0
          },
          pickedRewards: [].concat((_state$pickedRewards = state == null ? void 0 : state.pickedRewards) != null ? _state$pickedRewards : [])
        };
      }
      function cloneMetaUpgradeState(state) {
        var _state$reserveBonus2, _state$shieldBonus2, _state$toolBonus5, _state$riverBonus, _state$startingCoins2, _state$visionBonus;
        return {
          reserveBonus: (_state$reserveBonus2 = state == null ? void 0 : state.reserveBonus) != null ? _state$reserveBonus2 : 0,
          shieldBonus: (_state$shieldBonus2 = state == null ? void 0 : state.shieldBonus) != null ? _state$shieldBonus2 : 0,
          toolBonus: (_state$toolBonus5 = state == null ? void 0 : state.toolBonus) != null ? _state$toolBonus5 : 0,
          riverBonus: (_state$riverBonus = state == null ? void 0 : state.riverBonus) != null ? _state$riverBonus : 0,
          startingCoins: (_state$startingCoins2 = state == null ? void 0 : state.startingCoins) != null ? _state$startingCoins2 : 0,
          visionBonus: (_state$visionBonus = state == null ? void 0 : state.visionBonus) != null ? _state$visionBonus : 0
        };
      }
      function createDefaultMetaProgressSnapshot() {
        return {
          bestMainlineLevel: 0,
          bestEndlessLayer: 0,
          dailyBestLevels: {},
          dailyStreak: 0,
          lastDailySeed: null,
          bestAdvancedTier: null
        };
      }
      function createDefaultMetaProfileSnapshot() {
        return {
          metaCoins: HULEBU_META_INITIAL_COINS,
          metaUpgrades: createHulebuMetaUpgradeState()
        };
      }
      function sanitizeAccountNumberMap(input) {
        if (!input || typeof input !== "object") {
          return {};
        }
        return Object.fromEntries(Object.entries(input).flatMap(function (_ref4) {
          var key = _ref4[0],
            value = _ref4[1];
          return typeof value === "number" && Number.isFinite(value) ? [[key, Math.max(0, value)]] : [];
        }));
      }
      function sanitizeAccountStringMap(input) {
        if (!input || typeof input !== "object") {
          return {};
        }
        return Object.fromEntries(Object.entries(input).flatMap(function (_ref5) {
          var key = _ref5[0],
            value = _ref5[1];
          return typeof value === "string" && value ? [[key, value]] : [];
        }));
      }
      function sanitizeAccountActiveRun(input) {
        if (!input || typeof input !== "object") {
          return null;
        }
        var activeRun = input;
        return typeof activeRun.sessionKey === "string" && typeof activeRun.updatedAt === "string" ? activeRun : null;
      }
      function sanitizeAccountProgressRecord(input) {
        var progress = input && typeof input === "object" ? input : {};
        return {
          bankedCoins: typeof progress.bankedCoins === "number" ? Math.max(0, progress.bankedCoins) : 0,
          bestEndlessLayer: typeof progress.bestEndlessLayer === "number" ? Math.max(0, progress.bestEndlessLayer) : 0,
          bestAscensionLevel: typeof progress.bestAscensionLevel === "number" ? Math.max(1, Math.min(4, progress.bestAscensionLevel)) : 1,
          dailyBestLevels: sanitizeAccountNumberMap(progress.dailyBestLevels),
          dailyStreak: typeof progress.dailyStreak === "number" ? Math.max(0, progress.dailyStreak) : 0,
          lastDailySeed: typeof progress.lastDailySeed === "string" && progress.lastDailySeed ? progress.lastDailySeed : null,
          achievements: sanitizeAccountStringMap(progress.achievements),
          upgrades: sanitizeAccountNumberMap(progress.upgrades),
          activeRun: sanitizeAccountActiveRun(progress.activeRun)
        };
      }
      function mergeNumberMaps(base, incoming) {
        var merged = _extends({}, base);
        Object.entries(incoming).forEach(function (_ref6) {
          var _merged$key;
          var key = _ref6[0],
            value = _ref6[1];
          merged[key] = Math.max(value, (_merged$key = merged[key]) != null ? _merged$key : 0);
        });
        return merged;
      }
      function mapAdvancedTierToAccountLevel(tier) {
        if (tier === "north") {
          return 4;
        }
        if (tier === "west") {
          return 3;
        }
        if (tier === "south") {
          return 2;
        }
        return 1;
      }
      function mapAccountLevelToAdvancedTier(level) {
        if (level >= 4) {
          return "north";
        }
        if (level === 3) {
          return "west";
        }
        if (level === 2) {
          return "south";
        }
        return null;
      }
      function pickLatestAccountActiveRun(accountActiveRun, localActiveRun) {
        var _accountActiveRun$upd, _localActiveRun$updat;
        if (!accountActiveRun) {
          return localActiveRun;
        }
        if (!localActiveRun) {
          return accountActiveRun;
        }
        var accountTime = Date.parse(String((_accountActiveRun$upd = accountActiveRun.updatedAt) != null ? _accountActiveRun$upd : ""));
        var localTime = Date.parse(String((_localActiveRun$updat = localActiveRun.updatedAt) != null ? _localActiveRun$updat : ""));
        if (!Number.isFinite(accountTime)) {
          return localActiveRun;
        }
        if (!Number.isFinite(localTime)) {
          return accountActiveRun;
        }
        return localTime >= accountTime ? localActiveRun : accountActiveRun;
      }
      function createCocosAccountActiveRunPayload(snapshot) {
        var _snapshot$pendingRunP3, _ref7, _effectiveProfile$dai;
        if (!snapshot) {
          return null;
        }
        var effectiveProfile = (_snapshot$pendingRunP3 = snapshot.pendingRunProfile) != null ? _snapshot$pendingRunP3 : snapshot.runProfile;
        var sessionParts = ["cocos", effectiveProfile.mode, String(snapshot.currentDisplayLevelOrder), (_ref7 = (_effectiveProfile$dai = effectiveProfile.dailySeed) != null ? _effectiveProfile$dai : effectiveProfile.advancedTier) != null ? _ref7 : snapshot.runArchetypeId];
        return {
          sessionKey: sessionParts.join(":"),
          updatedAt: snapshot.updatedAt,
          source: "cocos",
          cocosSnapshot: snapshot
        };
      }
      function isHulebuRunProfile(value) {
        var _profile$startOrder;
        if (!value || typeof value !== "object") {
          return false;
        }
        var profile = value;
        if (profile.mode !== "mainline" && profile.mode !== "endless" && profile.mode !== "daily" && profile.mode !== "advanced" || typeof profile.displayName !== "string" || profile.displayName.length === 0 || !Number.isInteger(profile.startOrder) || ((_profile$startOrder = profile.startOrder) != null ? _profile$startOrder : 0) < 1) {
          return false;
        }
        if (profile.mode === "daily" && (typeof profile.dailySeed !== "string" || profile.dailySeed.length === 0)) {
          return false;
        }
        return profile.mode !== "advanced" || profile.advancedTier === "east" || profile.advancedTier === "south" || profile.advancedTier === "west" || profile.advancedTier === "north";
      }
      function isResumableRunPhase(value) {
        return value === "playing" || value === "cleared" || value === "reward" || value === "event" || value === "advancedAbility" || value === "archetype" || value === "settlement";
      }
      function isResumableCoordinatorPhase(resumablePhase, coordinatorPhase) {
        if (resumablePhase === "playing") {
          return coordinatorPhase === "playing.idle" || coordinatorPhase === "playing.comboChoosing" || coordinatorPhase === "playing.discardChoosing";
        }
        if (resumablePhase === "cleared") {
          return coordinatorPhase === "encounterCleared";
        }
        if (resumablePhase === "reward") {
          return coordinatorPhase === "rewardChoice";
        }
        if (resumablePhase === "event") {
          return coordinatorPhase === "eventChoice";
        }
        if (resumablePhase === "settlement") {
          return coordinatorPhase === "settlement";
        }
        return coordinatorPhase === "bossIntro";
      }
      function validateRunRewardState(value, knownRewardIds) {
        if (!value || typeof value !== "object") {
          throw new Error("Active run snapshot has invalid rewards.");
        }
        var state = value;
        for (var _iterator2 = _createForOfIteratorHelperLoose([["reserveBonus", state.reserveBonus], ["shieldBonus", state.shieldBonus], ["startingCoins", state.startingCoins]]), _step2; !(_step2 = _iterator2()).done;) {
          var _step2$value = _step2.value,
            name = _step2$value[0],
            numericValue = _step2$value[1];
          requireSnapshotCount(numericValue, "runRewards." + name);
        }
        if (typeof state.firstProtect !== "boolean") {
          throw new Error("runRewards.firstProtect must be a boolean.");
        }
        validateSnapshotCountRecord(state.toolBonus, ["shuffle", "undo", "discard", "vision"], "runRewards.toolBonus");
        validateSnapshotCountRecord(state.scoreBonus, ["hu", "gang", "peng", "chi", "bugang"], "runRewards.scoreBonus");
        if (!Array.isArray(state.pickedRewards) || state.pickedRewards.some(function (rewardId) {
          return typeof rewardId !== "string" || !knownRewardIds.has(rewardId);
        })) {
          throw new Error("Active run snapshot contains an unknown picked reward.");
        }
      }
      function validateMetaUpgradeState(value) {
        validateSnapshotCountRecord(value, ["reserveBonus", "shieldBonus", "toolBonus", "riverBonus", "startingCoins", "visionBonus"], "metaUpgrades");
      }
      function validateCoordinatorChoiceContext(snapshot, profile, currentDisplayLevelOrder, runArchetypeId, levelConfig, levelCount, knownRewardIds) {
        var context = snapshot.context;
        if (!context || typeof context !== "object" || !Array.isArray(context.rewardCandidateIds) || !Array.isArray(context.eventOptionIds)) {
          throw new Error("Active run snapshot has invalid coordinator choice context.");
        }
        if (context.targetLevelOrder !== null && (!Number.isInteger(context.targetLevelOrder) || context.targetLevelOrder < 1)) {
          throw new Error("Active run snapshot has invalid target level order.");
        }
        if (context.rewardCandidateIds.some(function (rewardId) {
          return !knownRewardIds.has(rewardId);
        })) {
          throw new Error("Active run snapshot has an unknown reward candidate.");
        }
        if (context.eventOptionIds.some(function (eventId) {
          return !getHulebuSpecialEventConfig(eventId);
        })) {
          throw new Error("Active run snapshot has an unknown event option.");
        }
        var expectedTargetLevelOrder = currentDisplayLevelOrder + 1;
        var currentFlowLevelOrder = getFlowLevelOrderForSnapshot(profile, currentDisplayLevelOrder, levelCount);
        var targetFlowLevelOrder = getFlowLevelOrderForSnapshot(profile, expectedTargetLevelOrder, levelCount);
        if (snapshot.phase === "rewardChoice") {
          var expectedRewardIds = getHulebuRewardChoicesForRun(profile, levelConfig);
          if (snapshot.context.targetLevelOrder !== expectedTargetLevelOrder || !HULEBU_REWARD_LEVEL_ORDERS.has(currentFlowLevelOrder) || !stringArraysEqual(snapshot.context.rewardCandidateIds, expectedRewardIds)) {
            throw new Error("Active run snapshot has reward choices that do not match the cleared level.");
          }
        }
        if (snapshot.phase === "eventChoice") {
          var expectedEventIds = getHulebuSpecialEventChoices(targetFlowLevelOrder, profile, runArchetypeId).map(function (event) {
            return event.id;
          });
          if (snapshot.context.targetLevelOrder !== expectedTargetLevelOrder || !HULEBU_EVENT_LEVEL_ORDERS.has(targetFlowLevelOrder) || !stringArraysEqual(snapshot.context.eventOptionIds, expectedEventIds)) {
            throw new Error("Active run snapshot has event choices that do not match the target level.");
          }
        }
      }
      function getFlowLevelOrderForSnapshot(profile, displayOrder, levelCount) {
        return profile.mode === "mainline" ? displayOrder : (displayOrder - 1) % levelCount + 1;
      }
      function stringArraysEqual(left, right) {
        return left.length === right.length && left.every(function (value, index) {
          return value === right[index];
        });
      }
      function validateSnapshotCountRecord(value, keys, path) {
        if (!value || typeof value !== "object") {
          throw new Error(path + " must be an object.");
        }
        for (var _iterator3 = _createForOfIteratorHelperLoose(keys), _step3; !(_step3 = _iterator3()).done;) {
          var key = _step3.value;
          requireSnapshotCount(value[key], path + "." + key);
        }
      }
      function requireSnapshotCount(value, path) {
        if (!Number.isInteger(value) || value < 0) {
          throw new Error(path + " must be a non-negative integer.");
        }
      }
      function isPersistableRunPhase(value) {
        return value === "encounterIntro" || value === "playing.idle" || value === "playing.comboChoosing" || value === "playing.discardChoosing" || value === "encounterCleared" || value === "rewardChoice" || value === "eventChoice" || value === "bossIntro" || value === "settlement";
      }
      function resolveResumableRunPhase(value) {
        return isResumableRunPhase(value) ? value : "playing";
      }
      function stripHudPrefix(value, prefix) {
        return value.startsWith(prefix + " ") ? value.slice(prefix.length + 1) : value;
      }
      function parseToolCounts(toolText) {
        return {
          wash: parseToolCount(toolText, "洗"),
          undo: parseToolCount(toolText, "撤"),
          discard: parseToolCount(toolText, "打")
        };
      }
      function parseToolCount(toolText, label) {
        var _match$;
        var match = new RegExp(label + "\\s+(\\d+)").exec(toolText);
        return (_match$ = match == null ? void 0 : match[1]) != null ? _match$ : null;
      }
      function mergeAchievementSnapshot(current, unlocks) {
        var next = _extends({}, current);
        Object.entries(unlocks).forEach(function (_ref8) {
          var id = _ref8[0],
            unlockedAt = _ref8[1];
          if (typeof unlockedAt === "string" && unlockedAt && !next[id]) {
            next[id] = unlockedAt;
          }
        });
        return next;
      }
      function getHigherAdvancedTier(current, next) {
        if (!next) {
          return current;
        }
        var weight = {
          east: 1,
          south: 2,
          west: 3,
          north: 4
        };
        if (!current) {
          return next;
        }
        return weight[next] >= weight[current] ? next : current;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/GameSession.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _extends, cclegacy;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "8c4e1py2bBPNaYnXhjDudBE", "GameSession", undefined);
      var GAME_COMBOS = ["chi", "peng", "gang", "bugang", "hu"];
      var GameSession = exports('GameSession', /*#__PURE__*/function () {
        function GameSession(runtime, revision) {
          if (revision === void 0) {
            revision = 0;
          }
          this.runtime = runtime;
          this.revision = revision;
        }
        var _proto = GameSession.prototype;
        _proto.dispatch = function dispatch(command) {
          var _this = this;
          switch (command.type) {
            case "tile.select":
              return this.dispatchMutation(command, function () {
                return _this.runtime.moveTileToSlot(command.tileId);
              }, {
                type: "tile.selected",
                tileId: command.tileId
              }, "Tile cannot be selected.");
            case "combo.execute":
              return this.executeCombo(command);
            case "combo.choose":
              return this.chooseCombo(command);
            case "tool.use":
              return this.useTool(command);
            case "slot.discard":
              if (!this.runtime.canUseDiscardTool()) {
                return this.reject(command, "Discard is not available.");
              }
              return this.dispatchMutation(command, function () {
                return _this.runtime.discardSlotTile(command.slotIndex);
              }, {
                type: "slot.discarded",
                slotIndex: command.slotIndex
              }, "Slot tile cannot be discarded.");
            case "reward.choose":
            case "event.choose":
            case "flow.pause":
            case "flow.resume":
              return this.reject(command, "Command belongs to the application flow coordinator.");
          }
        };
        _proto.snapshot = function snapshot() {
          return {
            schemaVersion: 1,
            revision: this.revision,
            levelOrder: this.runtime.getLevelOrder(),
            status: this.runtime.isLevelCleared() ? "cleared" : "playing",
            runtime: this.runtime.exportSnapshot()
          };
        };
        _proto.getComboCandidateOptions = function getComboCandidateOptions(combo) {
          return this.runtime.getComboCandidateOptions(combo);
        };
        _proto.canUseDiscardTool = function canUseDiscardTool() {
          return this.runtime.canUseDiscardTool();
        };
        _proto.executeCombo = function executeCombo(command) {
          var _this2 = this;
          var candidates = this.runtime.getComboCandidateOptions(command.combo);
          if (candidates.length === 0) {
            return this.reject(command, "No matching combo candidate.");
          }
          if (candidates.length > 1) {
            return this.acceptWithoutMutation({
              type: "combo.choice.required",
              combo: command.combo,
              candidates: cloneCandidates(candidates)
            });
          }
          var candidate = candidates[0];
          return this.dispatchMutation(command, function () {
            return _this2.runtime.executeComboByKey(candidate.key);
          }, {
            type: "combo.executed",
            combo: command.combo,
            candidateId: candidate.key
          }, "Combo candidate can no longer be executed.");
        };
        _proto.chooseCombo = function chooseCombo(command) {
          var _this3 = this;
          var candidate = GAME_COMBOS.flatMap(function (combo) {
            return _this3.runtime.getComboCandidateOptions(combo);
          }).find(function (option) {
            return option.key === command.candidateId;
          });
          if (!candidate) {
            return this.reject(command, "Combo candidate id is not available.");
          }
          return this.dispatchMutation(command, function () {
            return _this3.runtime.executeComboByKey(candidate.key);
          }, {
            type: "combo.executed",
            combo: candidate.type,
            candidateId: candidate.key
          }, "Combo candidate can no longer be executed.");
        };
        _proto.useTool = function useTool(command) {
          var _this4 = this;
          if (command.tool === "discard") {
            return this.runtime.canUseDiscardTool() ? this.acceptWithoutMutation({
              type: "discard.choice.required"
            }) : this.reject(command, "Discard is not available.");
          }
          return this.dispatchMutation(command, command.tool === "shuffle" ? function () {
            return _this4.runtime.useShuffleTool();
          } : function () {
            return _this4.runtime.useUndoTool();
          }, {
            type: "tool.used",
            tool: command.tool
          }, (command.tool === "shuffle" ? "Shuffle" : "Undo") + " is not available.");
        };
        _proto.dispatchMutation = function dispatchMutation(command, mutate, event, rejectionReason) {
          var wasCleared = this.runtime.isLevelCleared();
          if (!mutate()) {
            return this.reject(command, rejectionReason);
          }
          this.revision += 1;
          var events = [event];
          if (!wasCleared && this.runtime.isLevelCleared()) {
            events.push({
              type: "level.cleared"
            });
          } else if (this.runtime.isDeadlocked()) {
            events.push({
              type: "level.failed",
              reason: "deadlock"
            });
          }
          return {
            accepted: true,
            changed: true,
            snapshot: this.snapshot(),
            events: events
          };
        };
        _proto.acceptWithoutMutation = function acceptWithoutMutation(event) {
          return {
            accepted: true,
            changed: false,
            snapshot: this.snapshot(),
            events: [event]
          };
        };
        _proto.reject = function reject(command, reason) {
          return {
            accepted: false,
            changed: false,
            snapshot: this.snapshot(),
            events: [{
              type: "command.rejected",
              commandType: command.type,
              reason: reason
            }]
          };
        };
        return GameSession;
      }());
      function cloneCandidates(candidates) {
        return candidates.map(function (candidate) {
          return _extends({}, candidate, {
            tileIds: [].concat(candidate.tileIds),
            labels: [].concat(candidate.labels),
            prefabKeys: [].concat(candidate.prefabKeys)
          });
        });
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HudBinder.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './HulebuSampleSceneModel.ts', './HulebuSpriteSafety.ts', './HulebuFormalUiCatalog.ts'], function (exports) {
  var _applyDecoratedDescriptor, _inheritsLoose, _initializerDefineProperty, _assertThisInitialized, cclegacy, _decorator, Label, Color, Sprite, resources, SpriteFrame, Node, UITransform, Vec3, Component, scaleLayoutValue, centerLayoutX, centerLayoutY, resolveHulebuRuntimeLayout, safeApplySpriteFrame, HULEBU_FORMAL_UI_SPRITES;
  return {
    setters: [function (module) {
      _applyDecoratedDescriptor = module.applyDecoratedDescriptor;
      _inheritsLoose = module.inheritsLoose;
      _initializerDefineProperty = module.initializerDefineProperty;
      _assertThisInitialized = module.assertThisInitialized;
    }, function (module) {
      cclegacy = module.cclegacy;
      _decorator = module._decorator;
      Label = module.Label;
      Color = module.Color;
      Sprite = module.Sprite;
      resources = module.resources;
      SpriteFrame = module.SpriteFrame;
      Node = module.Node;
      UITransform = module.UITransform;
      Vec3 = module.Vec3;
      Component = module.Component;
    }, function (module) {
      scaleLayoutValue = module.scaleLayoutValue;
      centerLayoutX = module.centerLayoutX;
      centerLayoutY = module.centerLayoutY;
      resolveHulebuRuntimeLayout = module.resolveHulebuRuntimeLayout;
    }, function (module) {
      safeApplySpriteFrame = module.safeApplySpriteFrame;
    }, function (module) {
      HULEBU_FORMAL_UI_SPRITES = module.HULEBU_FORMAL_UI_SPRITES;
    }],
    execute: function () {
      var _dec, _dec2, _dec3, _dec4, _dec5, _dec6, _class, _class2, _descriptor, _descriptor2, _descriptor3, _descriptor4, _descriptor5;
      cclegacy._RF.push({}, "e9478NNf71J44EgVuGpUrkj", "HudBinder", undefined);
      var ccclass = _decorator.ccclass,
        property = _decorator.property;
      var HUD_START_X = 18;
      var HUD_LABEL_WIDTHS = [72, 62, 46, 58, 118];
      var HUD_LABEL_HEIGHT = 26;
      var HUD_BADGE_SPRITES = [HULEBU_FORMAL_UI_SPRITES.hud.tileCounter, HULEBU_FORMAL_UI_SPRITES.hud.levelBadge, HULEBU_FORMAL_UI_SPRITES.hud.scoreBadge, HULEBU_FORMAL_UI_SPRITES.hud.scoreBadge, HULEBU_FORMAL_UI_SPRITES.hud.tileCounter];
      var HudBinder = exports('HudBinder', (_dec = ccclass("HudBinder"), _dec2 = property(Label), _dec3 = property(Label), _dec4 = property(Label), _dec5 = property(Label), _dec6 = property(Label), _dec(_class = (_class2 = /*#__PURE__*/function (_Component) {
        _inheritsLoose(HudBinder, _Component);
        function HudBinder() {
          var _this;
          for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
            args[_key] = arguments[_key];
          }
          _this = _Component.call.apply(_Component, [this].concat(args)) || this;
          _initializerDefineProperty(_this, "boardRemainingLabel", _descriptor, _assertThisInitialized(_this));
          _initializerDefineProperty(_this, "slotStatusLabel", _descriptor2, _assertThisInitialized(_this));
          _initializerDefineProperty(_this, "scoreLabel", _descriptor3, _assertThisInitialized(_this));
          _initializerDefineProperty(_this, "coinsLabel", _descriptor4, _assertThisInitialized(_this));
          _initializerDefineProperty(_this, "toolLabel", _descriptor5, _assertThisInitialized(_this));
          return _this;
        }
        var _proto = HudBinder.prototype;
        _proto.applyHud = function applyHud(hud) {
          var _this$boardRemainingL, _this$slotStatusLabel, _this$scoreLabel, _this$coinsLabel, _this$toolLabel;
          this.boardRemainingLabel = (_this$boardRemainingL = this.boardRemainingLabel) != null ? _this$boardRemainingL : this.resolveLabel("BoardRemainingLabel", 0);
          this.slotStatusLabel = (_this$slotStatusLabel = this.slotStatusLabel) != null ? _this$slotStatusLabel : this.resolveLabel("SlotStatusLabel", 1);
          this.scoreLabel = (_this$scoreLabel = this.scoreLabel) != null ? _this$scoreLabel : this.resolveLabel("ScoreLabel", 2);
          this.coinsLabel = (_this$coinsLabel = this.coinsLabel) != null ? _this$coinsLabel : this.resolveLabel("CoinsLabel", 3);
          this.toolLabel = (_this$toolLabel = this.toolLabel) != null ? _this$toolLabel : this.resolveLabel("ToolLabel", 4);
          this.positionLabel(this.boardRemainingLabel, 0);
          this.positionLabel(this.slotStatusLabel, 1);
          this.positionLabel(this.scoreLabel, 2);
          this.positionLabel(this.coinsLabel, 3);
          this.positionLabel(this.toolLabel, 4);
          this.setLabel(this.boardRemainingLabel, hud.boardRemainingText);
          this.setLabel(this.slotStatusLabel, hud.slotStatusText);
          this.setLabel(this.scoreLabel, hud.scoreText);
          this.setLabel(this.coinsLabel, hud.coinsText);
          this.setLabel(this.toolLabel, hud.bossText ? hud.toolText + " \xB7 " + hud.bossText : hud.toolText);
        };
        _proto.setLabel = function setLabel(label, value) {
          if (label) {
            label.string = value;
          }
        };
        _proto.positionLabel = function positionLabel(label, index) {
          if (label) {
            this.configureLabel(label);
            this.positionLabelNode(label.node, index);
            this.applyBadgeSprite(label.node, index);
          }
        };
        _proto.resolveLabel = function resolveLabel(nodeName, index) {
          var _this$findLabel;
          return (_this$findLabel = this.findLabel(nodeName)) != null ? _this$findLabel : this.ensureLabel(nodeName, index);
        };
        _proto.findLabel = function findLabel(nodeName) {
          var _this$node$getChildBy, _this$node$getChildBy2;
          return (_this$node$getChildBy = (_this$node$getChildBy2 = this.node.getChildByName(nodeName)) == null ? void 0 : _this$node$getChildBy2.getComponent(Label)) != null ? _this$node$getChildBy : null;
        };
        _proto.ensureLabel = function ensureLabel(nodeName, index) {
          var _this$node$getChildBy3, _node$getComponent;
          var node = (_this$node$getChildBy3 = this.node.getChildByName(nodeName)) != null ? _this$node$getChildBy3 : this.createLabelNode(nodeName, index);
          this.positionLabelNode(node, index);
          var label = (_node$getComponent = node.getComponent(Label)) != null ? _node$getComponent : node.addComponent(Label);
          this.configureLabel(label);
          return label;
        };
        _proto.configureLabel = function configureLabel(label) {
          var layout = this.getVisibleLayout();
          label.fontSize = scaleLayoutValue(12, layout.scale);
          label.lineHeight = scaleLayoutValue(16, layout.scale);
          label.horizontalAlign = Label.HorizontalAlign.LEFT;
          label.verticalAlign = Label.VerticalAlign.CENTER;
          label.color = new Color(255, 249, 236, 255);
        };
        _proto.applyBadgeSprite = function applyBadgeSprite(labelNode, index) {
          var _badgeNode$getCompone;
          var badgeNode = this.ensureBadgeNode(labelNode, index);
          var sprite = (_badgeNode$getCompone = badgeNode.getComponent(Sprite)) != null ? _badgeNode$getCompone : badgeNode.addComponent(Sprite);
          var path = HUD_BADGE_SPRITES[index];
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          resources.load(path, SpriteFrame, function (error, spriteFrame) {
            if (error || !spriteFrame) {
              badgeNode.active = false;
              return;
            }
            if (!safeApplySpriteFrame(badgeNode, sprite, spriteFrame)) {
              return;
            }
            badgeNode.active = true;
          });
        };
        _proto.ensureBadgeNode = function ensureBadgeNode(labelNode, index) {
          var _badgeNode$getCompone2;
          var badgeNode = labelNode.getChildByName("HudBadgeArt");
          if (!badgeNode) {
            badgeNode = new Node("HudBadgeArt");
            badgeNode.layer = labelNode.layer;
            labelNode.addChild(badgeNode);
          }
          var uiTransform = (_badgeNode$getCompone2 = badgeNode.getComponent(UITransform)) != null ? _badgeNode$getCompone2 : badgeNode.addComponent(UITransform);
          uiTransform.setContentSize(this.getLabelWidth(index), this.getLabelHeight());
          badgeNode.setPosition(new Vec3(0, 0, -1));
          badgeNode.setSiblingIndex(0);
          return badgeNode;
        };
        _proto.createLabelNode = function createLabelNode(nodeName, index) {
          var node = new Node(nodeName);
          node.layer = this.node.layer;
          this.node.addChild(node);
          this.positionLabelNode(node, index);
          node.addComponent(UITransform).setContentSize(this.getLabelWidth(index), this.getLabelHeight());
          return node;
        };
        _proto.positionLabelNode = function positionLabelNode(node, index) {
          var layout = this.getVisibleLayout();
          node.setPosition(new Vec3(centerLayoutX(layout.labelCenters[index], layout), centerLayoutY(layout.y, layout), 0));
          var uiTransform = node.getComponent(UITransform);
          uiTransform == null || uiTransform.setContentSize(this.getLabelWidth(index), this.getLabelHeight());
        };
        _proto.getVisibleLayout = function getVisibleLayout() {
          var visibleSize = getVisibleLayoutSize();
          var gapX = scaleLayoutValue(4, visibleSize.scale);
          var cursor = scaleLayoutValue(HUD_START_X, visibleSize.scale);
          var labelCenters = HUD_LABEL_WIDTHS.map(function (width) {
            var scaledWidth = scaleLayoutValue(width, visibleSize.scale);
            var center = cursor + scaledWidth / 2;
            cursor += scaledWidth + gapX;
            return Math.round(center);
          });
          return {
            labelCenters: labelCenters,
            y: visibleSize.height - scaleLayoutValue(40, visibleSize.scale),
            scale: visibleSize.scale,
            width: visibleSize.width,
            height: visibleSize.height
          };
        };
        _proto.getLabelWidth = function getLabelWidth(index) {
          var layout = this.getVisibleLayout();
          return scaleLayoutValue(HUD_LABEL_WIDTHS[index], layout.scale);
        };
        _proto.getLabelHeight = function getLabelHeight() {
          var layout = this.getVisibleLayout();
          return scaleLayoutValue(HUD_LABEL_HEIGHT, layout.scale);
        };
        return HudBinder;
      }(Component), (_descriptor = _applyDecoratedDescriptor(_class2.prototype, "boardRemainingLabel", [_dec2], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor2 = _applyDecoratedDescriptor(_class2.prototype, "slotStatusLabel", [_dec3], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor3 = _applyDecoratedDescriptor(_class2.prototype, "scoreLabel", [_dec4], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor4 = _applyDecoratedDescriptor(_class2.prototype, "coinsLabel", [_dec5], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor5 = _applyDecoratedDescriptor(_class2.prototype, "toolLabel", [_dec6], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      })), _class2)) || _class));
      function getVisibleLayoutSize() {
        var visibleSize = resolveHulebuRuntimeLayout();
        return {
          width: visibleSize.width,
          height: visibleSize.height,
          scale: visibleSize.scale
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuAuthAdapter.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "6807bgkIjhCL7Bh5mMVODss", "HulebuAuthAdapter", undefined);
      /**
       * Cocos Web 预览认证适配器。
       * 微信小游戏/小程序发布时在同一接口下替换为 wx.login + 服务端会话实现，
       * 客户端不保存 AppSecret 或 session_key。
       */
      var HulebuPreviewAuthAdapter = exports('HulebuPreviewAuthAdapter', /*#__PURE__*/function () {
        function HulebuPreviewAuthAdapter() {}
        var _proto = HulebuPreviewAuthAdapter.prototype;
        _proto.signIn = function signIn(mode) {
          return Promise.resolve({
            mode: mode,
            subject: mode === "wechat" ? "preview-wechat-user" : "preview-guest-user",
            displayName: mode === "wechat" ? "微信试玩用户" : "游客",
            isPreview: true
          });
        };
        return HulebuPreviewAuthAdapter;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuConfiguredSceneModel.ts", ['cc', './HulebuLevelConfig.ts', './HulebuRuntimeState.ts'], function (exports) {
  var cclegacy, createHulebuRuntimeLevelForRun, HULEBU_MAINLINE_RUN_PROFILE, HulebuRuntimeState;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      createHulebuRuntimeLevelForRun = module.createHulebuRuntimeLevelForRun;
      HULEBU_MAINLINE_RUN_PROFILE = module.HULEBU_MAINLINE_RUN_PROFILE;
    }, function (module) {
      HulebuRuntimeState = module.HulebuRuntimeState;
    }],
    execute: function () {
      exports('createHulebuConfiguredSceneModelForLayout', createHulebuConfiguredSceneModelForLayout);
      cclegacy._RF.push({}, "f1e79AeF79N2JHvrEmKCXjm", "HulebuConfiguredSceneModel", undefined);
      function createHulebuConfiguredSceneModelForLayout(layout, levelIndex, runRewards, levelModifiers, metaUpgrades, runArchetype, runProfile, displayOrder) {
        if (levelIndex === void 0) {
          levelIndex = 0;
        }
        if (runProfile === void 0) {
          runProfile = HULEBU_MAINLINE_RUN_PROFILE;
        }
        var runtimeState = new HulebuRuntimeState(createHulebuRuntimeLevelForRun(levelIndex, runProfile, displayOrder), runRewards, levelModifiers, metaUpgrades, runArchetype);
        return {
          runtimeState: runtimeState,
          sceneModel: runtimeState.toSceneModel(layout)
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuFormalUiCatalog.ts", ['cc', './HulebuV3UiCatalog.ts'], function (exports) {
  var cclegacy, HULEBU_V3_UI_VERSION, HULEBU_V3_UI_SPRITES;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      HULEBU_V3_UI_VERSION = module.HULEBU_V3_UI_VERSION;
      HULEBU_V3_UI_SPRITES = module.HULEBU_V3_UI_SPRITES;
    }],
    execute: function () {
      exports('getHulebuFormalMahjongSpritePath', getHulebuFormalMahjongSpritePath);
      cclegacy._RF.push({}, "93713d0iYxLxrjVVT6pit1m", "HulebuFormalUiCatalog", undefined);
      var HULEBU_FORMAL_UI_VERSION = exports('HULEBU_FORMAL_UI_VERSION', HULEBU_V3_UI_VERSION);
      var HULEBU_FORMAL_UI_SPRITES = exports('HULEBU_FORMAL_UI_SPRITES', {
        background: HULEBU_V3_UI_SPRITES.backgrounds.gameplay,
        hud: {
          levelBadge: HULEBU_V3_UI_SPRITES.hud.level,
          scoreBadge: HULEBU_V3_UI_SPRITES.hud.score,
          tileCounter: HULEBU_V3_UI_SPRITES.hud.remaining,
          counterToggle: HULEBU_V3_UI_SPRITES.hud.counterToggle
        },
        board: {
          discardSlots: HULEBU_V3_UI_SPRITES.playfield.looseDropZone,
          handSlots: HULEBU_V3_UI_SPRITES.playfield.handSlot
        },
        actions: {
          chi: {
            normal: HULEBU_V3_UI_SPRITES.actions.chi,
            active: HULEBU_V3_UI_SPRITES.actions.chi,
            disabled: HULEBU_V3_UI_SPRITES.t291.states.actionChiDisabled
          },
          peng: {
            normal: HULEBU_V3_UI_SPRITES.actions.peng,
            active: HULEBU_V3_UI_SPRITES.actions.peng,
            disabled: HULEBU_V3_UI_SPRITES.t291.states.actionPengDisabled
          },
          gang: {
            normal: HULEBU_V3_UI_SPRITES.actions.gang,
            active: HULEBU_V3_UI_SPRITES.actions.gang,
            disabled: HULEBU_V3_UI_SPRITES.t291.states.actionGangDisabled
          },
          hu: {
            normal: HULEBU_V3_UI_SPRITES.actions.hu,
            active: HULEBU_V3_UI_SPRITES.actions.hu,
            disabled: HULEBU_V3_UI_SPRITES.t291.states.actionHuDisabled
          },
          bugang: {
            normal: HULEBU_V3_UI_SPRITES.actions.bugang,
            active: HULEBU_V3_UI_SPRITES.actions.bugang,
            disabled: HULEBU_V3_UI_SPRITES.t291.states.actionBugangDisabled
          }
        },
        tools: {
          shuffle: HULEBU_V3_UI_SPRITES.tools.shuffle,
          undo: HULEBU_V3_UI_SPRITES.tools.undo,
          hint: HULEBU_V3_UI_SPRITES.tools.discard,
          buff: HULEBU_V3_UI_SPRITES.icons.amulet,
          counter: HULEBU_V3_UI_SPRITES.hud.counterToggle
        },
        cards: {
          combo: HULEBU_V3_UI_SPRITES.cards.reward,
          score: HULEBU_V3_UI_SPRITES.cards.reward,
          slot: HULEBU_V3_UI_SPRITES.cards.upgrade,
          wind: HULEBU_V3_UI_SPRITES.cards.event
        },
        modals: {
          comboChoice: HULEBU_V3_UI_SPRITES.panels.comboChoice,
          pause: HULEBU_V3_UI_SPRITES.panels.pause,
          settings: HULEBU_V3_UI_SPRITES.panels.settings,
          settlement: HULEBU_V3_UI_SPRITES.panels.resultStats,
          tutorial: HULEBU_V3_UI_SPRITES.misc.tutorialFrame
        }
      });
      function getHulebuFormalMahjongSpritePath(fileName) {
        return "ui/formal-v1/tiles/mahjong/" + fileName + "/spriteFrame";
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuLevelConfig.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './HulebuMountainGenerator.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, cclegacy, generateHulebuMountain;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      generateHulebuMountain = module.generateHulebuMountain;
    }],
    execute: function () {
      exports({
        createHulebuAdvancedRunProfile: createHulebuAdvancedRunProfile,
        createHulebuDailyRunProfile: createHulebuDailyRunProfile,
        createHulebuGraphMountainLevelConfig: createHulebuGraphMountainLevelConfig,
        createHulebuRuntimeLevelForRun: createHulebuRuntimeLevelForRun,
        getHulebuAdvancedAbilityChoices: getHulebuAdvancedAbilityChoices,
        getHulebuAdvancedRunPressureConfig: getHulebuAdvancedRunPressureConfig,
        getHulebuArchetypeSpecialEventPool: getHulebuArchetypeSpecialEventPool,
        getHulebuBossVariantForRun: getHulebuBossVariantForRun,
        getHulebuDailyMutatorProfile: getHulebuDailyMutatorProfile,
        getHulebuLevelConfigByIndex: getHulebuLevelConfigByIndex,
        getHulebuLevelIndexByOrder: getHulebuLevelIndexByOrder,
        getHulebuLevelIndexForRunOrder: getHulebuLevelIndexForRunOrder,
        getHulebuModeSpecialEventPool: getHulebuModeSpecialEventPool,
        getHulebuRewardChoicesForRun: getHulebuRewardChoicesForRun,
        getHulebuRunArchetypeConfig: getHulebuRunArchetypeConfig,
        getHulebuSpecialEventChoices: getHulebuSpecialEventChoices,
        getHulebuSpecialEventConfig: getHulebuSpecialEventConfig,
        shouldCompleteHulebuRunAtOrder: shouldCompleteHulebuRunAtOrder
      });
      cclegacy._RF.push({}, "8e228ynjpVFy6n9f3BT8NS/", "HulebuLevelConfig", undefined);
      var HULEBU_BASE_DEFAULTS = {
        slotLimit: 8,
        reserveLimit: 1,
        shields: 1,
        firstProtect: true,
        tools: {
          shuffle: 1,
          undo: 1,
          discard: 1,
          vision: 1
        }
      };
      var HULEBU_REWARD_LEVEL_ORDERS = exports('HULEBU_REWARD_LEVEL_ORDERS', new Set([3, 6, 9, 13, 16, 19]));
      var HULEBU_EVENT_LEVEL_ORDERS = exports('HULEBU_EVENT_LEVEL_ORDERS', new Set([6, 8, 10, 14, 18]));
      var HULEBU_BOSS_LEVEL_ORDERS = exports('HULEBU_BOSS_LEVEL_ORDERS', new Set([10, 20]));
      var HULEBU_ENDLESS_START_ORDER = exports('HULEBU_ENDLESS_START_ORDER', 21);
      var HULEBU_ADVANCED_START_ORDER = exports('HULEBU_ADVANCED_START_ORDER', 31);
      var HULEBU_COCOS_STACK_OVERLAP_THRESHOLD = exports('HULEBU_COCOS_STACK_OVERLAP_THRESHOLD', 0.08);
      var HULEBU_GRAPH_COCOS_CENTER = {
        x: 310,
        y: 180
      };
      var HULEBU_GRAPH_COCOS_MAX_SPAN = {
        x: 320,
        y: 360
      };
      var HULEBU_COCOS_TILE_SIZE = {
        width: 32,
        height: 43
      };
      var HULEBU_GRAPH_COCOS_LAYER_OFFSET = 8;
      var HULEBU_GRAPH_TEMPLATE_ROTATION = exports('HULEBU_GRAPH_TEMPLATE_ROTATION', ["center-tower", "two-wings", "cross", "ring", "long-wall", "islands", "canyon", "staircase"]);
      var HULEBU_REWARD_LABELS = exports('HULEBU_REWARD_LABELS', {
        first_protect_shield: "留一手",
        reserve_plus_1: "暗格",
        shield_plus_1: "满槽护符",
        undo_plus_1: "回手",
        vision_plus_1: "看山",
        gang_score_plus_25: "开杠见喜",
        chi_score_plus_8: "顺风吃",
        coin_plus_20: "压岁钱",
        peng_score_plus_10: "碰上开花",
        shuffle_plus_1: "洗山",
        advanced_east_probe: "东风探手",
        advanced_east_flow: "顺手摸牌",
        advanced_south_river_guard: "护河留手",
        advanced_south_stable_table: "稳河控口",
        advanced_west_trial_audit: "试炼审计",
        advanced_west_tail_gate: "牌尾留门",
        advanced_north_kong_tide: "杠潮压顶",
        advanced_north_stable_life: "稳压续命"
      });
      var HULEBU_ADVANCED_REWARD_POOLS = exports('HULEBU_ADVANCED_REWARD_POOLS', {
        east: ["advanced_east_probe", "advanced_east_flow"],
        south: ["advanced_south_river_guard", "advanced_south_stable_table"],
        west: ["advanced_west_trial_audit", "advanced_west_tail_gate"],
        north: ["advanced_north_kong_tide", "advanced_north_stable_life"]
      });
      var HULEBU_ADVANCED_ABILITIES = exports('HULEBU_ADVANCED_ABILITIES', [{
        id: "sealed_wall_guard",
        name: "封盘护河",
        subtitle: "开局获得护河留手，每关打牌 +1",
        tiers: ["south", "west", "north"],
        rewardIds: ["advanced_south_river_guard"],
        coinBonus: 0,
        toolBonus: {
          discard: 1
        },
        toolLocks: {}
      }, {
        id: "late_fire",
        name: "迟火",
        subtitle: "开局获得顺手摸牌，每关铜钱 +10",
        tiers: ["east", "west", "north"],
        rewardIds: ["advanced_east_flow"],
        coinBonus: 10,
        toolBonus: {},
        toolLocks: {}
      }, {
        id: "tail_buffer",
        name: "牌尾缓冲",
        subtitle: "开局获得牌尾留门，每关撤回 +1",
        tiers: ["west", "north"],
        rewardIds: ["advanced_west_tail_gate"],
        coinBonus: 0,
        toolBonus: {
          undo: 1
        },
        toolLocks: {}
      }]);
      var HULEBU_SPECIAL_EVENTS = exports('HULEBU_SPECIAL_EVENTS', [{
        id: "old_player",
        name: "路遇老雀",
        subtitle: "本关开局铜钱 +20",
        rarity: "common",
        tags: ["补钱", "稳开"],
        dangerLevel: 0,
        effect: {
          type: "coin",
          amount: 20
        }
      }, {
        id: "old_tile_box",
        name: "旧牌匣",
        subtitle: "本关撤回 +1",
        rarity: "common",
        tags: ["容错", "工具"],
        dangerLevel: 0,
        effect: {
          type: "tool",
          tool: "undo",
          amount: 1
        }
      }, {
        id: "dark_table",
        name: "暗灯牌局",
        subtitle: "本关禁用看山，换取节奏压力",
        rarity: "rare",
        tags: ["压信息", "风险"],
        dangerLevel: 2,
        effect: {
          type: "forbid_tool",
          tool: "vision"
        }
      }, {
        id: "sealed_wall",
        name: "封盘押后",
        subtitle: "本关禁用洗牌，保留原牌势",
        rarity: "rare",
        tags: ["压工具", "封盘"],
        dangerLevel: 2,
        effect: {
          type: "forbid_tool",
          tool: "shuffle"
        }
      }]);
      var HULEBU_ADVANCED_SPECIAL_EVENT_POOLS = exports('HULEBU_ADVANCED_SPECIAL_EVENT_POOLS', {
        east: [{
          id: "advanced_east_trial",
          name: "东风试胆",
          subtitle: "本关撤回 +1，试探牌势",
          rarity: "advanced",
          tags: ["高阶", "试探", "容错"],
          dangerLevel: 1,
          effect: {
            type: "tool",
            tool: "undo",
            amount: 1
          }
        }],
        south: [{
          id: "advanced_south_stake",
          name: "南桌续押",
          subtitle: "本关铜钱 +20，保留续压空间",
          rarity: "advanced",
          tags: ["高阶", "续压", "补钱"],
          dangerLevel: 1,
          effect: {
            type: "coin",
            amount: 20
          }
        }],
        west: [{
          id: "advanced_west_watch",
          name: "西风照听",
          subtitle: "本关看山 +1，审牌尾留门",
          rarity: "advanced",
          tags: ["高阶", "信息", "审牌"],
          dangerLevel: 1,
          effect: {
            type: "tool",
            tool: "vision",
            amount: 1
          }
        }],
        north: [{
          id: "advanced_north_tail",
          name: "北风断尾",
          subtitle: "本关撤回 +1，保留尾门容错",
          rarity: "advanced",
          tags: ["高阶", "尾门", "容错"],
          dangerLevel: 2,
          effect: {
            type: "tool",
            tool: "undo",
            amount: 1
          }
        }]
      });
      var HULEBU_ENDLESS_SPECIAL_EVENTS = exports('HULEBU_ENDLESS_SPECIAL_EVENTS', [{
        id: "endless_long_supply",
        name: "长山补给",
        subtitle: "本关洗牌 +1，撑住章节长线",
        rarity: "rare",
        tags: ["无尽", "续航", "工具"],
        dangerLevel: 1,
        effect: {
          type: "tool",
          tool: "shuffle",
          amount: 1
        }
      }, {
        id: "endless_deep_tail",
        name: "深山留尾",
        subtitle: "本关撤回 +1，应对尾盘卡口",
        rarity: "rare",
        tags: ["无尽", "尾盘", "容错"],
        dangerLevel: 1,
        effect: {
          type: "tool",
          tool: "undo",
          amount: 1
        }
      }]);
      var HULEBU_DAILY_SPECIAL_EVENTS = exports('HULEBU_DAILY_SPECIAL_EVENTS', [{
        id: "daily_lucky_draw",
        name: "今日手气",
        subtitle: "本关铜钱 +20，记录今日开局",
        rarity: "rare",
        tags: ["每日", "补钱", "轻压"],
        dangerLevel: 0,
        effect: {
          type: "coin",
          amount: 20
        }
      }, {
        id: "daily_rule_twist",
        name: "今日变招",
        subtitle: "本关禁用看山，换取每日词缀压力",
        rarity: "rare",
        tags: ["每日", "词缀", "压信息"],
        dangerLevel: 2,
        effect: {
          type: "forbid_tool",
          tool: "vision"
        }
      }]);
      var HULEBU_DAILY_MUTATORS = exports('HULEBU_DAILY_MUTATORS', [{
        key: "river-pressure",
        label: "今日词缀：牌河压顶",
        detail: "前中段更容易遇到弃牌与河控压力。",
        rewardLabel: "今日奖励：河灯筹码",
        rewardBias: ["advanced_south_river_guard", "shield_plus_1", "undo_plus_1"],
        eventBias: ["daily_rule_twist", "archetype_tool_pack"],
        featuredCombos: ["peng", "gang"]
      }, {
        key: "late-sprint",
        label: "今日词缀：牌尾追击",
        detail: "残局节奏更紧，胡流更容易打出收官。",
        rewardLabel: "今日奖励：尾巡印记",
        rewardBias: ["advanced_west_tail_gate", "gang_score_plus_25", "undo_plus_1"],
        eventBias: ["daily_lucky_draw", "archetype_hu_tail_gate"],
        featuredCombos: ["hu"]
      }, {
        key: "kong-engine",
        label: "今日词缀：杠响回巡",
        detail: "杠相关机会更密集，适合追爆发。",
        rewardLabel: "今日奖励：杠响铜契",
        rewardBias: ["advanced_north_kong_tide", "gang_score_plus_25", "shuffle_plus_1"],
        eventBias: ["archetype_gang_wall_push", "daily_lucky_draw"],
        featuredCombos: ["gang", "bugang"]
      }, {
        key: "vision-weave",
        label: "今日词缀：看山织线",
        detail: "信息流和试路更容易连成一线。",
        rewardLabel: "今日奖励：织线签",
        rewardBias: ["vision_plus_1", "shuffle_plus_1", "advanced_east_probe"],
        eventBias: ["archetype_vision_dark_bargain", "daily_lucky_draw"],
        featuredCombos: ["chi"]
      }, {
        key: "rescue-cache",
        label: "今日词缀：余槽救场",
        detail: "中段容错和救场收益更吃香。",
        rewardLabel: "今日奖励：回袋符",
        rewardBias: ["reserve_plus_1", "first_protect_shield", "shield_plus_1"],
        eventBias: ["daily_lucky_draw", "archetype_tool_pack"],
        featuredCombos: ["hu"]
      }, {
        key: "wall-bulwark",
        label: "今日词缀：挡墙续押",
        detail: "续墙、挡墙和封尾路线更稳。",
        rewardLabel: "今日奖励：墙脉铜牌",
        rewardBias: ["advanced_south_stable_table", "shield_plus_1", "vision_plus_1"],
        eventBias: ["daily_rule_twist", "advanced_south_stake"],
        featuredCombos: ["peng"]
      }, {
        key: "odds-burn",
        label: "今日词缀：押线点火",
        detail: "更容易摸到试锋、压注和收账线。",
        rewardLabel: "今日奖励：点火铜签",
        rewardBias: ["coin_plus_20", "advanced_east_flow", "gang_score_plus_25"],
        eventBias: ["daily_lucky_draw", "advanced_east_trial"],
        featuredCombos: ["chi", "hu"]
      }, {
        key: "lock-tail",
        label: "今日词缀：封尾落锁",
        detail: "残局更容易转成封尾与死锁手感。",
        rewardLabel: "今日奖励：尾锁牌印",
        rewardBias: ["advanced_west_tail_gate", "undo_plus_1", "first_protect_shield"],
        eventBias: ["daily_rule_twist", "advanced_north_tail"],
        featuredCombos: ["hu", "gang"]
      }]);
      var HULEBU_ARCHETYPE_SPECIAL_EVENT_POOLS = exports('HULEBU_ARCHETYPE_SPECIAL_EVENT_POOLS', {
        chi: [{
          id: "archetype_chi_smooth_line",
          name: "顺手开线",
          subtitle: "本关铜钱 +20，顺吃流先铺节奏",
          rarity: "rare",
          tags: ["吃流", "开线", "补钱"],
          dangerLevel: 0,
          effect: {
            type: "coin",
            amount: 20
          }
        }],
        peng: [{
          id: "archetype_peng_keep_hand",
          name: "碰口留手",
          subtitle: "本关撤回 +1，保留碰牌容错",
          rarity: "rare",
          tags: ["碰流", "容错", "手牌"],
          dangerLevel: 0,
          effect: {
            type: "tool",
            tool: "undo",
            amount: 1
          }
        }],
        gang: [{
          id: "archetype_gang_wall_push",
          name: "杠墙推山",
          subtitle: "本关洗牌 +1，为开杠找入口",
          rarity: "rare",
          tags: ["杠流", "开山", "工具"],
          dangerLevel: 1,
          effect: {
            type: "tool",
            tool: "shuffle",
            amount: 1
          }
        }],
        hu: [{
          id: "archetype_hu_tail_gate",
          name: "胡门留尾",
          subtitle: "本关看山 +1，提前审 3+3+2",
          rarity: "rare",
          tags: ["胡流", "信息", "收口"],
          dangerLevel: 1,
          effect: {
            type: "tool",
            tool: "vision",
            amount: 1
          }
        }],
        tool: [{
          id: "archetype_tool_pack",
          name: "工具补包",
          subtitle: "本关打牌 +1，给道具流留河口",
          rarity: "rare",
          tags: ["道具", "牌河", "补给"],
          dangerLevel: 0,
          effect: {
            type: "tool",
            tool: "discard",
            amount: 1
          }
        }],
        vision: [{
          id: "archetype_vision_dark_bargain",
          name: "明暗换眼",
          subtitle: "本关禁用洗牌，换取信息流压力判断",
          rarity: "rare",
          tags: ["信息", "压工具", "判断"],
          dangerLevel: 2,
          effect: {
            type: "forbid_tool",
            tool: "shuffle"
          }
        }]
      });
      var HULEBU_ALL_SPECIAL_EVENTS = [].concat(HULEBU_SPECIAL_EVENTS, Object.values(HULEBU_ADVANCED_SPECIAL_EVENT_POOLS).flat(), HULEBU_ENDLESS_SPECIAL_EVENTS, HULEBU_DAILY_SPECIAL_EVENTS, Object.values(HULEBU_ARCHETYPE_SPECIAL_EVENT_POOLS).flat());
      var HULEBU_SPECIAL_EVENT_LABELS = exports('HULEBU_SPECIAL_EVENT_LABELS', HULEBU_ALL_SPECIAL_EVENTS.reduce(function (labels, event) {
        var _extends2;
        return _extends({}, labels, (_extends2 = {}, _extends2[event.id] = event.name, _extends2));
      }, {}));
      var HULEBU_SPECIAL_EVENT_RARITY_LABELS = exports('HULEBU_SPECIAL_EVENT_RARITY_LABELS', {
        common: "普通",
        rare: "稀有",
        advanced: "高阶"
      });
      var HULEBU_SPECIAL_EVENT_DANGER_LABELS = exports('HULEBU_SPECIAL_EVENT_DANGER_LABELS', {
        0: "无压",
        1: "轻压",
        2: "高压",
        3: "险局"
      });
      var HULEBU_RUN_ARCHETYPES = exports('HULEBU_RUN_ARCHETYPES', [{
        id: "chi",
        name: "顺吃流",
        subtitle: "本局吃牌得分 +6",
        effect: {
          scoreBonus: {
            chi: 6
          }
        }
      }, {
        id: "peng",
        name: "碰开流",
        subtitle: "本局碰牌得分 +8",
        effect: {
          scoreBonus: {
            peng: 8
          }
        }
      }, {
        id: "gang",
        name: "开杠流",
        subtitle: "本局杠和补杠得分 +15",
        effect: {
          scoreBonus: {
            gang: 15,
            bugang: 15
          }
        }
      }, {
        id: "hu",
        name: "追胡流",
        subtitle: "本局胡牌得分 +30",
        effect: {
          scoreBonus: {
            hu: 30
          }
        }
      }, {
        id: "tool",
        name: "道具流",
        subtitle: "本局洗牌、撤回、打牌各 +1",
        effect: {
          toolBonus: {
            shuffle: 1,
            undo: 1,
            discard: 1
          }
        }
      }, {
        id: "vision",
        name: "信息流",
        subtitle: "本局看山 +2，开局铜钱 +10",
        effect: {
          startingCoins: 10,
          toolBonus: {
            vision: 2
          }
        }
      }]);
      var HULEBU_RUN_ARCHETYPE_LABELS = exports('HULEBU_RUN_ARCHETYPE_LABELS', HULEBU_RUN_ARCHETYPES.reduce(function (labels, archetype) {
        var _extends3;
        return _extends({}, labels, (_extends3 = {}, _extends3[archetype.id] = archetype.name, _extends3));
      }, {}));
      function getHulebuRunArchetypeConfig(archetypeId) {
        var _HULEBU_RUN_ARCHETYPE;
        return (_HULEBU_RUN_ARCHETYPE = HULEBU_RUN_ARCHETYPES.find(function (archetype) {
          return archetype.id === archetypeId;
        })) != null ? _HULEBU_RUN_ARCHETYPE : HULEBU_RUN_ARCHETYPES[0];
      }
      function getHulebuSpecialEventConfig(eventId) {
        var _HULEBU_ALL_SPECIAL_E;
        return (_HULEBU_ALL_SPECIAL_E = HULEBU_ALL_SPECIAL_EVENTS.find(function (event) {
          return event.id === eventId;
        })) != null ? _HULEBU_ALL_SPECIAL_E : null;
      }
      function getHulebuSpecialEventChoices(levelOrder, profile, archetypeId) {
        if (profile === void 0) {
          profile = HULEBU_MAINLINE_RUN_PROFILE;
        }
        var startIndex = Math.max(0, levelOrder - 1) % HULEBU_SPECIAL_EVENTS.length;
        var baseChoices = Array.from({
          length: 3
        }, function (_, index) {
          return HULEBU_SPECIAL_EVENTS[(startIndex + index) % HULEBU_SPECIAL_EVENTS.length];
        });
        var modeChoices = getHulebuModeSpecialEventPool(profile);
        var archetypeChoices = getHulebuArchetypeSpecialEventPool(archetypeId);
        if (modeChoices.length === 0 && archetypeChoices.length === 0) {
          return baseChoices;
        }
        return [].concat(archetypeChoices, modeChoices, baseChoices).filter(function (event, index, events) {
          return events.findIndex(function (candidate) {
            return candidate.id === event.id;
          }) === index;
        }).slice(0, 3);
      }
      function getHulebuArchetypeSpecialEventPool(archetypeId) {
        var _HULEBU_ARCHETYPE_SPE;
        if (!archetypeId) {
          return [];
        }
        return (_HULEBU_ARCHETYPE_SPE = HULEBU_ARCHETYPE_SPECIAL_EVENT_POOLS[archetypeId]) != null ? _HULEBU_ARCHETYPE_SPE : [];
      }
      function getHulebuModeSpecialEventPool(profile) {
        if (profile.mode === "advanced" && profile.advancedTier) {
          var _HULEBU_ADVANCED_SPEC;
          return (_HULEBU_ADVANCED_SPEC = HULEBU_ADVANCED_SPECIAL_EVENT_POOLS[profile.advancedTier]) != null ? _HULEBU_ADVANCED_SPEC : [];
        }
        if (profile.mode === "endless") {
          return HULEBU_ENDLESS_SPECIAL_EVENTS;
        }
        if (profile.mode === "daily") {
          var _profile$dailySeed;
          var dailyMutator = getHulebuDailyMutatorProfile((_profile$dailySeed = profile.dailySeed) != null ? _profile$dailySeed : "");
          return [].concat(getHulebuSpecialEventsByIds(dailyMutator.eventBias), HULEBU_DAILY_SPECIAL_EVENTS).filter(function (event, index, events) {
            return events.findIndex(function (candidate) {
              return candidate.id === event.id;
            }) === index;
          });
        }
        return [];
      }
      var HULEBU_GRAPH_LEVELS = [{
        id: "validation_intro_peng",
        order: 1,
        name: "入门场",
        subtitle: "单一碰",
        rewardPool: ["first_protect_shield", "shield_plus_1", "vision_plus_1"],
        seed: "hulebu-cocos-001-intro-peng",
        templateId: "long-wall",
        targetTileCount: 15,
        maxStackDepth: 5,
        honorWeight: 0.18
      }, {
        id: "validation_chi_line",
        order: 2,
        name: "顺子场",
        subtitle: "吃的识别",
        rewardPool: ["reserve_plus_1", "chi_score_plus_8", "coin_plus_20"],
        seed: "hulebu-cocos-002-chi-line",
        targetTileCount: 36,
        maxStackDepth: 5,
        honorWeight: 0.16
      }, {
        id: "validation_gang_conflict",
        order: 3,
        name: "杠冲突场",
        subtitle: "碰还是杠",
        rewardPool: ["shield_plus_1", "undo_plus_1", "gang_score_plus_25"],
        seed: "hulebu-cocos-003-gang-conflict",
        targetTileCount: 42,
        maxStackDepth: 5,
        honorWeight: 0.26
      }, {
        id: "validation_multi_choice",
        order: 4,
        name: "多组合场",
        subtitle: "吃碰同现",
        rewardPool: ["first_protect_shield", "chi_score_plus_8", "gang_score_plus_25"],
        seed: "hulebu-cocos-004-multi-choice",
        targetTileCount: 48,
        maxStackDepth: 5,
        honorWeight: 0.18
      }, {
        id: "validation_danger",
        order: 5,
        name: "危局场",
        subtitle: "满槽救场",
        rewardPool: ["reserve_plus_1", "shield_plus_1", "undo_plus_1"],
        seed: "hulebu-cocos-005-danger",
        targetTileCount: 54,
        maxStackDepth: 5,
        honorWeight: 0.28
      }, {
        id: "mvp_006_three_suits",
        order: 6,
        name: "三门初会",
        subtitle: "胡牌试手",
        rewardPool: ["peng_score_plus_10", "chi_score_plus_8", "vision_plus_1"],
        seed: "hulebu-cocos-006-three-suits",
        targetTileCount: 60,
        maxStackDepth: 5,
        honorWeight: 0.2
      }, {
        id: "mvp_007_keep_gang",
        order: 7,
        name: "留杠一手",
        subtitle: "别急着碰",
        rewardPool: ["gang_score_plus_25", "undo_plus_1", "shield_plus_1"],
        seed: "hulebu-cocos-007-keep-gang",
        targetTileCount: 66,
        maxStackDepth: 5,
        honorWeight: 0.2
      }, {
        id: "mvp_008_chain_chi",
        order: 8,
        name: "连吃试手",
        subtitle: "顺子压力",
        rewardPool: ["chi_score_plus_8", "shuffle_plus_1", "coin_plus_20"],
        seed: "hulebu-cocos-008-chain-chi",
        targetTileCount: 72,
        maxStackDepth: 5,
        honorWeight: 0.18
      }, {
        id: "mvp_009_counter_reading",
        order: 9,
        name: "看余牌",
        subtitle: "判断孤张",
        rewardPool: ["vision_plus_1", "first_protect_shield", "peng_score_plus_10"],
        seed: "hulebu-cocos-009-counter-reading",
        targetTileCount: 78,
        maxStackDepth: 5,
        honorWeight: 0.32
      }, {
        id: "mvp_010_final_mix",
        order: 10,
        name: "胡了卜",
        subtitle: "第一段 Boss",
        rewardPool: ["shield_plus_1", "gang_score_plus_25", "shuffle_plus_1"],
        seed: "hulebu-cocos-010-boss-one",
        targetTileCount: 84,
        maxStackDepth: 5,
        honorWeight: 0.3,
        bossGoals: [{
          type: "combo_count",
          combo: "chi",
          target: 1
        }, {
          type: "combo_count",
          combo: "peng",
          target: 1
        }, {
          type: "combo_count",
          combo: "gang",
          target: 1
        }, {
          type: "suit_set",
          suits: ["wan", "tiao", "tong"],
          eachTarget: 1
        }, {
          type: "score_target",
          target: 80
        }]
      }, {
        id: "mvp_011_honor_pressure",
        order: 11,
        name: "字牌压阵",
        subtitle: "东南西北",
        rewardPool: ["peng_score_plus_10", "vision_plus_1", "reserve_plus_1"],
        seed: "hulebu-cocos-011-honor-pressure",
        targetTileCount: 90,
        maxStackDepth: 5,
        honorWeight: 0.36
      }, {
        id: "mvp_012_pair_wait",
        order: 12,
        name: "对子等风",
        subtitle: "碰牌压力",
        rewardPool: ["shield_plus_1", "undo_plus_1", "coin_plus_20"],
        seed: "hulebu-cocos-012-pair-wait",
        targetTileCount: 102,
        maxStackDepth: 5,
        honorWeight: 0.26
      }, {
        id: "mvp_013_reward_checkpoint",
        order: 13,
        name: "十三小歇",
        subtitle: "奖励节点",
        rewardPool: ["reserve_plus_1", "shuffle_plus_1", "chi_score_plus_8"],
        seed: "hulebu-cocos-013-reward",
        targetTileCount: 96,
        maxStackDepth: 5,
        honorWeight: 0.22
      }, {
        id: "mvp_014_cross_suit_chains",
        order: 14,
        name: "双线顺子",
        subtitle: "交错吃牌",
        rewardPool: ["chi_score_plus_8", "vision_plus_1", "undo_plus_1"],
        seed: "hulebu-cocos-014-cross-suit",
        targetTileCount: 102,
        maxStackDepth: 5,
        honorWeight: 0.2
      }, {
        id: "mvp_015_honor_triplets",
        order: 15,
        name: "三元试炼",
        subtitle: "中字发财",
        rewardPool: ["peng_score_plus_10", "shield_plus_1", "gang_score_plus_25"],
        seed: "hulebu-cocos-015-honor-triplets",
        targetTileCount: 108,
        maxStackDepth: 6,
        honorWeight: 0.38
      }, {
        id: "mvp_016_reward_checkpoint",
        order: 16,
        name: "十六回补",
        subtitle: "奖励节点",
        rewardPool: ["first_protect_shield", "coin_plus_20", "shuffle_plus_1"],
        seed: "hulebu-cocos-016-reward",
        targetTileCount: 114,
        maxStackDepth: 6,
        honorWeight: 0.28
      }, {
        id: "mvp_017_gang_tax",
        order: 17,
        name: "杠上加压",
        subtitle: "四张诱惑",
        rewardPool: ["gang_score_plus_25", "undo_plus_1", "reserve_plus_1"],
        seed: "hulebu-cocos-017-gang-tax",
        targetTileCount: 120,
        maxStackDepth: 6,
        honorWeight: 0.22
      }, {
        id: "mvp_018_counter_mix",
        order: 18,
        name: "余牌混战",
        subtitle: "读牌选择",
        rewardPool: ["vision_plus_1", "chi_score_plus_8", "peng_score_plus_10"],
        seed: "hulebu-cocos-018-counter-mix",
        targetTileCount: 126,
        maxStackDepth: 6,
        honorWeight: 0.24
      }, {
        id: "mvp_019_final_reward",
        order: 19,
        name: "终章前夜",
        subtitle: "最后奖励",
        rewardPool: ["shield_plus_1", "shuffle_plus_1", "coin_plus_20"],
        seed: "hulebu-cocos-019-final-reward",
        targetTileCount: 132,
        maxStackDepth: 6,
        honorWeight: 0.34
      }, {
        id: "mvp_020_boss_hulebu",
        order: 20,
        name: "终局胡了卜",
        subtitle: "第二段 Boss",
        rewardPool: ["gang_score_plus_25", "peng_score_plus_10", "vision_plus_1"],
        seed: "hulebu-cocos-020-final-boss",
        targetTileCount: 138,
        maxStackDepth: 6,
        honorWeight: 0.36,
        bossGoals: [{
          type: "combo_count",
          combo: "chi",
          target: 1
        }, {
          type: "combo_count",
          combo: "peng",
          target: 2
        }, {
          type: "combo_count",
          combo: "gang",
          target: 1
        }, {
          type: "combo_count",
          combo: "hu",
          target: 1
        }, {
          type: "suit_set",
          suits: ["wan", "tong", "tiao", "honor"],
          eachTarget: 1
        }, {
          type: "score_target",
          target: 180
        }]
      }];
      var HULEBU_LEVEL_ONE_CONFIG = exports('HULEBU_LEVEL_ONE_CONFIG', createHulebuGraphMountainLevelConfig(HULEBU_GRAPH_LEVELS[0]));
      var HULEBU_LEVEL_CONFIGS = exports('HULEBU_LEVEL_CONFIGS', [HULEBU_LEVEL_ONE_CONFIG].concat(HULEBU_GRAPH_LEVELS.slice(1).map(function (level) {
        return createHulebuGraphMountainLevelConfig(level);
      })));
      var HULEBU_BOSS_VARIANTS = exports('HULEBU_BOSS_VARIANTS', {
        main_trial: {
          id: "main_trial",
          name: "中段试炼",
          subtitle: "检查吃碰杠与三门齐",
          extraGoals: []
        },
        final_king: {
          id: "final_king",
          name: "胡了卜王",
          subtitle: "终局 Boss，要求胡牌收口",
          extraGoals: []
        },
        advanced_variant: {
          id: "advanced_variant",
          name: "高阶 Boss 变体",
          subtitle: "额外要求胡牌或终局收口",
          extraGoals: [{
            type: "combo_count",
            combo: "hu",
            target: 1
          }]
        },
        endless_chapter: {
          id: "endless_chapter",
          name: "章节 Boss",
          subtitle: "无尽章节尾部压力",
          extraGoals: [{
            type: "score_target",
            target: 160
          }]
        },
        daily_mutator: {
          id: "daily_mutator",
          name: "今日 Boss 变体",
          subtitle: "每日词缀附加题",
          extraGoals: [{
            type: "combo_count",
            combo: "peng",
            target: 1
          }]
        }
      });
      var HULEBU_MAINLINE_RUN_PROFILE = exports('HULEBU_MAINLINE_RUN_PROFILE', {
        mode: "mainline",
        displayName: "主线",
        startOrder: 1
      });
      var HULEBU_ENDLESS_RUN_PROFILE = exports('HULEBU_ENDLESS_RUN_PROFILE', {
        mode: "endless",
        displayName: "无尽",
        startOrder: HULEBU_ENDLESS_START_ORDER
      });
      var HULEBU_ADVANCED_RUN_PROFILES = exports('HULEBU_ADVANCED_RUN_PROFILES', {
        east: {
          mode: "advanced",
          displayName: "东风场",
          startOrder: HULEBU_ADVANCED_START_ORDER,
          advancedTier: "east"
        },
        south: {
          mode: "advanced",
          displayName: "南风场",
          startOrder: HULEBU_ADVANCED_START_ORDER + 10,
          advancedTier: "south"
        },
        west: {
          mode: "advanced",
          displayName: "西风场",
          startOrder: HULEBU_ADVANCED_START_ORDER + 20,
          advancedTier: "west"
        },
        north: {
          mode: "advanced",
          displayName: "北风场",
          startOrder: HULEBU_ADVANCED_START_ORDER + 30,
          advancedTier: "north"
        }
      });
      var HULEBU_ADVANCED_RUN_PRESSURES = exports('HULEBU_ADVANCED_RUN_PRESSURES', {
        east: {
          tier: "east",
          name: "东风压场",
          subtitle: "开局看山 -1",
          coinBonus: 0,
          toolBonus: {
            vision: -1
          },
          toolLocks: {}
        },
        south: {
          tier: "south",
          name: "南风封山",
          subtitle: "禁用洗牌，看山 -1",
          coinBonus: 0,
          toolBonus: {
            vision: -1
          },
          toolLocks: {
            shuffle: true
          }
        },
        west: {
          tier: "west",
          name: "西风紧手",
          subtitle: "禁用洗牌，撤回 -1，看山 -1",
          coinBonus: 0,
          toolBonus: {
            undo: -1,
            vision: -1
          },
          toolLocks: {
            shuffle: true
          }
        },
        north: {
          tier: "north",
          name: "北风死局",
          subtitle: "禁用洗牌和看山，撤回 -1，打牌 -1",
          coinBonus: 0,
          toolBonus: {
            undo: -1,
            discard: -1
          },
          toolLocks: {
            shuffle: true,
            vision: true
          }
        }
      });
      function createHulebuAdvancedRunProfile(tier) {
        return HULEBU_ADVANCED_RUN_PROFILES[tier];
      }
      function getHulebuAdvancedRunPressureConfig(profile) {
        var _HULEBU_ADVANCED_RUN_;
        if (profile.mode !== "advanced" || !profile.advancedTier) {
          return null;
        }
        return (_HULEBU_ADVANCED_RUN_ = HULEBU_ADVANCED_RUN_PRESSURES[profile.advancedTier]) != null ? _HULEBU_ADVANCED_RUN_ : null;
      }
      function getHulebuRewardChoicesForRun(profile, level) {
        var _HULEBU_ADVANCED_REWA;
        if (profile.mode === "daily") {
          var _profile$dailySeed2;
          var dailyMutator = getHulebuDailyMutatorProfile((_profile$dailySeed2 = profile.dailySeed) != null ? _profile$dailySeed2 : "");
          return [].concat(dailyMutator.rewardBias, level.rewardPool).filter(function (rewardId, index, rewards) {
            return rewards.indexOf(rewardId) === index;
          }).slice(0, 3);
        }
        if (profile.mode !== "advanced" || !profile.advancedTier) {
          return level.rewardPool.slice(0, 3);
        }
        var advancedRewards = (_HULEBU_ADVANCED_REWA = HULEBU_ADVANCED_REWARD_POOLS[profile.advancedTier]) != null ? _HULEBU_ADVANCED_REWA : [];
        return [].concat(advancedRewards, level.rewardPool).filter(function (rewardId, index, rewards) {
          return rewards.indexOf(rewardId) === index;
        }).slice(0, 3);
      }
      function getHulebuAdvancedAbilityChoices(profile) {
        if (profile.mode !== "advanced" || !profile.advancedTier) {
          return [];
        }
        var tierChoices = HULEBU_ADVANCED_ABILITIES.filter(function (ability) {
          return ability.tiers.indexOf(profile.advancedTier) >= 0;
        });
        return tierChoices.slice(0, 3);
      }
      function createHulebuDailyRunProfile(dailySeed) {
        return {
          mode: "daily",
          displayName: "每日",
          startOrder: 1,
          dailySeed: dailySeed
        };
      }
      function getHulebuDailyMutatorProfile(seed) {
        return HULEBU_DAILY_MUTATORS[hashDailySeed(seed || "today") % HULEBU_DAILY_MUTATORS.length];
      }
      function getHulebuLevelConfigByIndex(levelIndex) {
        var normalizedIndex = Math.min(Math.max(0, levelIndex), HULEBU_LEVEL_CONFIGS.length - 1);
        return HULEBU_LEVEL_CONFIGS[normalizedIndex];
      }
      function createHulebuRuntimeLevelForRun(levelIndex, profile, displayOrder) {
        if (profile === void 0) {
          profile = HULEBU_MAINLINE_RUN_PROFILE;
        }
        var baseLevel = getHulebuLevelConfigByIndex(levelIndex);
        var bossVariant = getHulebuBossVariantForRun(profile, displayOrder != null ? displayOrder : baseLevel.order);
        if (!bossVariant || baseLevel.bossGoals.length === 0) {
          return cloneHulebuRuntimeLevelConfig(baseLevel);
        }
        var existingGoalKeys = new Set(baseLevel.bossGoals.map(function (goal) {
          return getBossGoalKey(goal);
        }));
        var extraGoals = bossVariant.extraGoals.filter(function (goal) {
          return !existingGoalKeys.has(getBossGoalKey(goal));
        });
        return _extends({}, cloneHulebuRuntimeLevelConfig(baseLevel), {
          bossVariant: cloneBossVariant(bossVariant),
          bossGoals: [].concat(copyBossGoals(baseLevel.bossGoals), copyBossGoals(extraGoals))
        });
      }
      function getHulebuBossVariantForRun(profile, displayOrder) {
        if (!HULEBU_BOSS_LEVEL_ORDERS.has(getHulebuBossBaseOrder(displayOrder))) {
          return null;
        }
        if (profile.mode === "advanced") {
          return HULEBU_BOSS_VARIANTS.advanced_variant;
        }
        if (profile.mode === "endless") {
          return HULEBU_BOSS_VARIANTS.endless_chapter;
        }
        if (profile.mode === "daily") {
          return HULEBU_BOSS_VARIANTS.daily_mutator;
        }
        return getHulebuBossBaseOrder(displayOrder) >= 20 ? HULEBU_BOSS_VARIANTS.final_king : HULEBU_BOSS_VARIANTS.main_trial;
      }
      function getHulebuLevelIndexByOrder(order) {
        return Math.max(0, HULEBU_LEVEL_CONFIGS.findIndex(function (level) {
          return level.order === order;
        }));
      }
      function getHulebuLevelIndexForRunOrder(profile, displayOrder) {
        if (profile.mode === "endless") {
          var loopStartIndex = getHulebuLevelIndexByOrder(11);
          var loopLevels = HULEBU_LEVEL_CONFIGS.length - loopStartIndex;
          return loopStartIndex + positiveModulo(displayOrder - HULEBU_ENDLESS_START_ORDER, loopLevels);
        }
        if (profile.mode === "daily") {
          var _profile$dailySeed3;
          var seedOffset = hashDailySeed((_profile$dailySeed3 = profile.dailySeed) != null ? _profile$dailySeed3 : "") % HULEBU_LEVEL_CONFIGS.length;
          return positiveModulo(displayOrder - 1 + seedOffset, HULEBU_LEVEL_CONFIGS.length);
        }
        if (profile.mode === "advanced") {
          var tierOffset = profile.advancedTier === "south" ? 2 : profile.advancedTier === "west" ? 4 : profile.advancedTier === "north" ? 6 : 0;
          var _loopStartIndex = getHulebuLevelIndexByOrder(11);
          var _loopLevels = HULEBU_LEVEL_CONFIGS.length - _loopStartIndex;
          return _loopStartIndex + positiveModulo(displayOrder - profile.startOrder + tierOffset, _loopLevels);
        }
        return getHulebuLevelIndexByOrder(displayOrder);
      }
      function getHulebuSpecialEventsByIds(eventIds) {
        return eventIds.flatMap(function (eventId) {
          var event = getHulebuSpecialEventConfig(eventId);
          return event ? [event] : [];
        });
      }
      function shouldCompleteHulebuRunAtOrder(profile, displayOrder) {
        return profile.mode === "mainline" && displayOrder > HULEBU_LEVEL_CONFIGS.length;
      }
      function createHulebuGraphMountainLevelConfig(options) {
        var _options$templateId;
        var templateId = (_options$templateId = options.templateId) != null ? _options$templateId : resolveGraphTemplateId(options.order);
        var openingFreeRange = resolveCocosOpeningFreeRange(options.order);
        var generated = generateHulebuMountain({
          templateId: templateId,
          seed: options.seed,
          tileCount: options.targetTileCount,
          maxLayer: options.maxStackDepth,
          initialFreeRange: openingFreeRange,
          randomness: 0.32 + Math.min(0.26, options.order * 0.01),
          decoyRate: Math.min(0.22, 0.06 + options.honorWeight * 0.3),
          honorWeight: options.honorWeight,
          comboOrder: ["peng", "chi", "gang", "hu"],
          targetDifficulty: options.order >= 17 ? "hard" : options.order >= 8 ? "normal" : "easy",
          templateParameters: {
            entranceCount: Math.min(14, 7 + Math.floor(options.order / 3)),
            releaseDensity: options.order >= 10 ? 0.46 : 0.58
          }
        });
        var bounds = resolveGraphTileBounds(generated.levelTiles);
        var tiles = enforceCocosInitialFreeMaximum(enforceCocosInitialFreeMinimum(rebuildCocosBlockers(generated.levelTiles.map(function (tile) {
          return mapGraphTileToCocosTile(tile, templateId, bounds);
        })), openingFreeRange.min), openingFreeRange.max);
        return {
          id: options.id,
          order: options.order,
          name: options.name,
          subtitle: options.subtitle,
          rewardPool: options.rewardPool,
          bossGoals: copyBossGoals(options.bossGoals),
          defaults: HULEBU_BASE_DEFAULTS,
          initialSlotOrder: [],
          initialReserveOrder: [],
          tiles: tiles
        };
      }
      function resolveCocosOpeningFreeRange(order) {
        if (order === 1) {
          return {
            min: 3,
            max: 3
          };
        }
        return {
          min: Math.min(10, 5 + Math.floor(order / 4)),
          max: Math.min(18, 6 + Math.floor((order - 1) / 2))
        };
      }
      function resolveGraphTemplateId(order) {
        return HULEBU_GRAPH_TEMPLATE_ROTATION[(order - 1) % HULEBU_GRAPH_TEMPLATE_ROTATION.length];
      }
      function mapGraphTileToCocosTile(tile, templateId, bounds) {
        var layerOffsetX = -HULEBU_GRAPH_COCOS_LAYER_OFFSET * tile.layer;
        var layerOffsetY = HULEBU_GRAPH_COCOS_LAYER_OFFSET * tile.layer;
        return {
          id: "graph_" + templateId + "_" + tile.id,
          suit: tile.suit,
          rank: normalizeGraphRank(tile),
          x: Math.round((tile.x - bounds.centerX) * bounds.scale + HULEBU_GRAPH_COCOS_CENTER.x + layerOffsetX),
          y: Math.round((tile.y - bounds.centerY) * bounds.scale + HULEBU_GRAPH_COCOS_CENTER.y + layerOffsetY),
          layer: tile.layer,
          blockedBy: [],
          location: "board"
        };
      }
      function rebuildCocosBlockers(tiles) {
        return tiles.map(function (tile) {
          return _extends({}, tile, {
            blockedBy: tiles.filter(function (candidate) {
              return candidate.id !== tile.id && candidate.layer > tile.layer && getCocosTileOverlapRatio(tile, candidate) >= HULEBU_COCOS_STACK_OVERLAP_THRESHOLD;
            }).map(function (candidate) {
              return candidate.id;
            }).sort()
          });
        });
      }
      function getCocosTileOverlapRatio(tile, blocker) {
        var left = Math.max(tile.x - HULEBU_COCOS_TILE_SIZE.width / 2, blocker.x - HULEBU_COCOS_TILE_SIZE.width / 2);
        var right = Math.min(tile.x + HULEBU_COCOS_TILE_SIZE.width / 2, blocker.x + HULEBU_COCOS_TILE_SIZE.width / 2);
        var top = Math.max(tile.y - HULEBU_COCOS_TILE_SIZE.height / 2, blocker.y - HULEBU_COCOS_TILE_SIZE.height / 2);
        var bottom = Math.min(tile.y + HULEBU_COCOS_TILE_SIZE.height / 2, blocker.y + HULEBU_COCOS_TILE_SIZE.height / 2);
        var overlapWidth = Math.max(0, right - left);
        var overlapHeight = Math.max(0, bottom - top);
        return overlapWidth * overlapHeight / (HULEBU_COCOS_TILE_SIZE.width * HULEBU_COCOS_TILE_SIZE.height);
      }
      function enforceCocosInitialFreeMinimum(tiles, minFreeCount) {
        var nextTiles = tiles.map(function (tile) {
          return _extends({}, tile, {
            blockedBy: [].concat(tile.blockedBy)
          });
        });
        var freeCount = function freeCount() {
          return nextTiles.filter(function (tile) {
            return tile.blockedBy.length === 0;
          }).length;
        };
        var releasedCount = 0;
        if (freeCount() >= minFreeCount) {
          return nextTiles;
        }
        var minY = Math.min.apply(Math, nextTiles.map(function (tile) {
          return tile.y;
        }));
        var maxLayer = Math.max.apply(Math, nextTiles.map(function (tile) {
          return tile.layer;
        }));
        var candidates = nextTiles.filter(function (tile) {
          return tile.blockedBy.length > 0;
        }).sort(function (left, right) {
          return left.layer - right.layer || left.blockedBy.length - right.blockedBy.length;
        });
        for (var _iterator = _createForOfIteratorHelperLoose(candidates), _step; !(_step = _iterator()).done;) {
          var tile = _step.value;
          if (freeCount() >= minFreeCount) {
            break;
          }
          tile.x = Math.round(HULEBU_GRAPH_COCOS_CENTER.x - 72 + releasedCount % 4 * 48);
          tile.y = Math.round(minY - 54 - Math.floor(releasedCount / 4) * 14);
          tile.layer = maxLayer;
          tile.blockedBy = [];
          releasedCount += 1;
          nextTiles = rebuildCocosBlockers(nextTiles);
        }
        return nextTiles;
      }
      function enforceCocosInitialFreeMaximum(tiles, maxFreeCount) {
        var nextTiles = tiles.map(function (tile) {
          return _extends({}, tile, {
            blockedBy: [].concat(tile.blockedBy)
          });
        });
        var getFreeTiles = function getFreeTiles() {
          return nextTiles.filter(function (tile) {
            return tile.blockedBy.length === 0;
          }).sort(function (a, b) {
            return a.layer - b.layer || a.x - b.x;
          });
        };
        var freeTiles = getFreeTiles();
        var guard = 50;
        var _loop = function _loop() {
            var _blockerDependents$ge4;
            guard--;
            var target = freeTiles[0];
            if (!target) {
              return 0; // break
            }

            var currentMaxLayer = Math.max.apply(Math, nextTiles.map(function (tile) {
              return tile.layer;
            }));
            if (target.layer >= currentMaxLayer) {
              return 0; // break
            }

            var blockerDependents = new Map();
            nextTiles.forEach(function (tile) {
              tile.blockedBy.forEach(function (blockerId) {
                var _blockerDependents$ge;
                blockerDependents.set(blockerId, ((_blockerDependents$ge = blockerDependents.get(blockerId)) != null ? _blockerDependents$ge : 0) + 1);
              });
            });
            var blocker = [].concat(freeTiles).reverse().filter(function (tile) {
              return tile.id !== target.id;
            }).sort(function (a, b) {
              var _blockerDependents$ge2, _blockerDependents$ge3;
              return ((_blockerDependents$ge2 = blockerDependents.get(a.id)) != null ? _blockerDependents$ge2 : 0) - ((_blockerDependents$ge3 = blockerDependents.get(b.id)) != null ? _blockerDependents$ge3 : 0);
            })[0];
            if (!blocker || ((_blockerDependents$ge4 = blockerDependents.get(blocker.id)) != null ? _blockerDependents$ge4 : 0) > 0) {
              return 0; // break
            }

            blocker.x = target.x;
            blocker.y = target.y;
            blocker.layer = Math.min(currentMaxLayer, target.layer + 1);
            nextTiles = rebuildCocosBlockers(nextTiles);
            freeTiles = getFreeTiles();
          },
          _ret;
        while (freeTiles.length > maxFreeCount && guard > 0) {
          _ret = _loop();
          if (_ret === 0) break;
        }
        return nextTiles;
      }
      function resolveGraphTileBounds(tiles) {
        var minX = Math.min.apply(Math, tiles.map(function (tile) {
          return tile.x;
        }));
        var maxX = Math.max.apply(Math, tiles.map(function (tile) {
          return tile.x;
        }));
        var minY = Math.min.apply(Math, tiles.map(function (tile) {
          return tile.y;
        }));
        var maxY = Math.max.apply(Math, tiles.map(function (tile) {
          return tile.y;
        }));
        var spanX = Math.max(1, maxX - minX);
        var spanY = Math.max(1, maxY - minY);
        return {
          centerX: (minX + maxX) / 2,
          centerY: (minY + maxY) / 2,
          scale: Math.min(HULEBU_GRAPH_COCOS_MAX_SPAN.x / spanX, HULEBU_GRAPH_COCOS_MAX_SPAN.y / spanY, 1)
        };
      }
      function normalizeGraphRank(tile) {
        if (tile.suit === "honor") {
          return Math.max(1, Math.min(7, tile.rank));
        }
        return Math.max(1, Math.min(9, tile.rank));
      }
      function copyBossGoals(goals) {
        return (goals != null ? goals : []).map(function (goal) {
          if (goal.type === "suit_set") {
            return _extends({}, goal, {
              suits: [].concat(goal.suits)
            });
          }
          return _extends({}, goal);
        });
      }
      function cloneHulebuRuntimeLevelConfig(level) {
        return _extends({}, level, {
          bossVariant: level.bossVariant ? cloneBossVariant(level.bossVariant) : undefined,
          rewardPool: [].concat(level.rewardPool),
          bossGoals: copyBossGoals(level.bossGoals),
          defaults: _extends({}, level.defaults, {
            tools: _extends({}, level.defaults.tools)
          }),
          initialSlotOrder: [].concat(level.initialSlotOrder),
          initialReserveOrder: [].concat(level.initialReserveOrder),
          tiles: level.tiles.map(function (tile) {
            return _extends({}, tile, {
              blockedBy: [].concat(tile.blockedBy)
            });
          })
        });
      }
      function cloneBossVariant(variant) {
        return _extends({}, variant, {
          extraGoals: copyBossGoals(variant.extraGoals)
        });
      }
      function getHulebuBossBaseOrder(displayOrder) {
        if (displayOrder >= HULEBU_ADVANCED_START_ORDER) {
          return displayOrder % 10 === 0 ? 20 : 10;
        }
        if (displayOrder >= HULEBU_ENDLESS_START_ORDER) {
          return displayOrder % 5 === 0 ? 20 : 10;
        }
        return displayOrder;
      }
      function getBossGoalKey(goal) {
        if (goal.type === "score_target") {
          return goal.type + ":" + goal.target;
        }
        if (goal.type === "suit_set") {
          return goal.type + ":" + goal.suits.join(",") + ":" + goal.eachTarget;
        }
        return goal.type + ":" + goal.combo + ":" + goal.target;
      }
      function positiveModulo(value, divisor) {
        return (value % divisor + divisor) % divisor;
      }
      function hashDailySeed(seed) {
        return seed.split("").reduce(function (hash, _char) {
          return hash * 31 + _char.charCodeAt(0) >>> 0;
        }, 0);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuMascotGuide.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './HulebuV3UiCatalog.ts', './HulebuSampleSceneModel.ts'], function (exports) {
  var _inheritsLoose, cclegacy, _decorator, Vec3, Node, UITransform, Sprite, tween, Label, Color, Graphics, resources, SpriteFrame, Component, HULEBU_V3_UI_SPRITES, resolveHulebuRuntimeLayout, centerLayoutX, scaleLayoutValue, centerLayoutY;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
      _decorator = module._decorator;
      Vec3 = module.Vec3;
      Node = module.Node;
      UITransform = module.UITransform;
      Sprite = module.Sprite;
      tween = module.tween;
      Label = module.Label;
      Color = module.Color;
      Graphics = module.Graphics;
      resources = module.resources;
      SpriteFrame = module.SpriteFrame;
      Component = module.Component;
    }, function (module) {
      HULEBU_V3_UI_SPRITES = module.HULEBU_V3_UI_SPRITES;
    }, function (module) {
      resolveHulebuRuntimeLayout = module.resolveHulebuRuntimeLayout;
      centerLayoutX = module.centerLayoutX;
      scaleLayoutValue = module.scaleLayoutValue;
      centerLayoutY = module.centerLayoutY;
    }],
    execute: function () {
      var _dec, _class;
      cclegacy._RF.push({}, "aa6318mjyBE2aibzR9y4qtU", "HulebuMascotGuide", undefined);
      var ccclass = _decorator.ccclass;
      var MASCOT_SPRITES = {
        idle: HULEBU_V3_UI_SPRITES.mascot.idle,
        guide: HULEBU_V3_UI_SPRITES.mascot.guide,
        think: HULEBU_V3_UI_SPRITES.mascot.think,
        happy: HULEBU_V3_UI_SPRITES.mascot.happy,
        failed: HULEBU_V3_UI_SPRITES.mascot.failed
      };
      var HulebuMascotGuide = exports('HulebuMascotGuide', (_dec = ccclass("HulebuMascotGuide"), _dec(_class = /*#__PURE__*/function (_Component) {
        _inheritsLoose(HulebuMascotGuide, _Component);
        function HulebuMascotGuide() {
          var _this;
          for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
            args[_key] = arguments[_key];
          }
          _this = _Component.call.apply(_Component, [this].concat(args)) || this;
          _this.artNode = null;
          _this.bubbleNode = null;
          _this.bubbleLabel = null;
          _this.bubbleArt = null;
          _this.state = "idle";
          _this.hintText = "";
          _this.bobTween = null;
          return _this;
        }
        var _proto = HulebuMascotGuide.prototype;
        _proto.showHint = function showHint(text, state, durationMs) {
          var _this2 = this;
          if (state === void 0) {
            state = "guide";
          }
          if (durationMs === void 0) {
            durationMs = 3200;
          }
          var layout = resolveHulebuRuntimeLayout();
          this.node.active = true;
          this.state = state;
          this.hintText = text;
          this.node.setPosition(new Vec3(centerLayoutX(layout.width - scaleLayoutValue(62, layout.scale), layout), centerLayoutY(layout.height - scaleLayoutValue(176, layout.scale), layout), 4));
          this.ensureArt(layout.scale);
          this.ensureBubble(layout.scale);
          this.applyStateSprite(state, layout.scale);
          this.updateBubble(text, layout.scale);
          this.scheduleOnce(function () {
            if (_this2.hintText === text) {
              _this2.hide();
            }
          }, durationMs / 1000);
        };
        _proto.hide = function hide() {
          var _this$bobTween;
          this.unscheduleAllCallbacks();
          this.hintText = "";
          this.node.active = false;
          (_this$bobTween = this.bobTween) == null || _this$bobTween.stop();
          this.bobTween = null;
        };
        _proto.ensureArt = function ensureArt(scale) {
          var _this$artNode$getComp, _this$artNode$getComp2, _this$bobTween2;
          if (!this.artNode) {
            this.artNode = new Node("MascotArt");
            this.artNode.layer = this.node.layer;
            this.node.addChild(this.artNode);
          }
          var transform = (_this$artNode$getComp = this.artNode.getComponent(UITransform)) != null ? _this$artNode$getComp : this.artNode.addComponent(UITransform);
          transform.setContentSize(scaleLayoutValue(68, scale), scaleLayoutValue(84, scale));
          this.artNode.setPosition(new Vec3(0, 0, 1));
          var sprite = (_this$artNode$getComp2 = this.artNode.getComponent(Sprite)) != null ? _this$artNode$getComp2 : this.artNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          (_this$bobTween2 = this.bobTween) == null || _this$bobTween2.stop();
          this.bobTween = tween(this.artNode).to(0.8, {
            position: new Vec3(0, scaleLayoutValue(3, scale), 1)
          }).to(0.8, {
            position: new Vec3(0, 0, 1)
          }).repeatForever().start();
          return this.artNode;
        };
        _proto.ensureBubble = function ensureBubble(scale) {
          var _this$bubbleNode$getC,
            _this$bubbleNode$getC2,
            _labelNode$getCompone,
            _labelNode$getCompone2,
            _this$bubbleNode$getC3,
            _this$bubbleArt$getCo,
            _this$bubbleArt$getCo2,
            _this3 = this;
          if (!this.bubbleNode) {
            this.bubbleNode = new Node("MascotBubble");
            this.bubbleNode.layer = this.node.layer;
            this.node.addChild(this.bubbleNode);
          }
          var transform = (_this$bubbleNode$getC = this.bubbleNode.getComponent(UITransform)) != null ? _this$bubbleNode$getC : this.bubbleNode.addComponent(UITransform);
          transform.setContentSize(scaleLayoutValue(176, scale), scaleLayoutValue(54, scale));
          this.bubbleNode.setPosition(new Vec3(-scaleLayoutValue(54, scale), scaleLayoutValue(49, scale), 2));
          var labelNode = (_this$bubbleNode$getC2 = this.bubbleNode.getChildByName("Label")) != null ? _this$bubbleNode$getC2 : new Node("Label");
          labelNode.layer = this.node.layer;
          if (!labelNode.parent) this.bubbleNode.addChild(labelNode);
          var labelTransform = (_labelNode$getCompone = labelNode.getComponent(UITransform)) != null ? _labelNode$getCompone : labelNode.addComponent(UITransform);
          labelTransform.setContentSize(scaleLayoutValue(152, scale), scaleLayoutValue(38, scale));
          labelNode.setPosition(new Vec3(0, 0, 2));
          this.bubbleLabel = (_labelNode$getCompone2 = labelNode.getComponent(Label)) != null ? _labelNode$getCompone2 : labelNode.addComponent(Label);
          this.bubbleLabel.fontSize = scaleLayoutValue(10, scale);
          this.bubbleLabel.lineHeight = scaleLayoutValue(13, scale);
          this.bubbleLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
          this.bubbleLabel.verticalAlign = Label.VerticalAlign.CENTER;
          this.bubbleLabel.enableWrapText = true;
          this.bubbleLabel.overflow = Label.Overflow.SHRINK;
          this.bubbleLabel.color = new Color(92, 58, 40, 255);
          var graphics = (_this$bubbleNode$getC3 = this.bubbleNode.getComponent(Graphics)) != null ? _this$bubbleNode$getC3 : this.bubbleNode.addComponent(Graphics);
          graphics.clear();
          graphics.fillColor = new Color(255, 247, 236, 245);
          graphics.strokeColor = new Color(245, 127, 126, 255);
          graphics.lineWidth = scaleLayoutValue(2, scale);
          graphics.roundRect(-transform.width / 2, -transform.height / 2, transform.width, transform.height, scaleLayoutValue(12, scale));
          graphics.fill();
          graphics.stroke();
          if (!this.bubbleArt) {
            this.bubbleArt = new Node("BubbleArt");
            this.bubbleArt.layer = this.node.layer;
            this.bubbleNode.addChild(this.bubbleArt);
          }
          var artTransform = (_this$bubbleArt$getCo = this.bubbleArt.getComponent(UITransform)) != null ? _this$bubbleArt$getCo : this.bubbleArt.addComponent(UITransform);
          artTransform.setContentSize(transform.width, transform.height);
          this.bubbleArt.setPosition(new Vec3(0, 0, 0));
          this.bubbleArt.setSiblingIndex(0);
          var bubbleSprite = (_this$bubbleArt$getCo2 = this.bubbleArt.getComponent(Sprite)) != null ? _this$bubbleArt$getCo2 : this.bubbleArt.addComponent(Sprite);
          bubbleSprite.sizeMode = Sprite.SizeMode.CUSTOM;
          resources.load(HULEBU_V3_UI_SPRITES.t291.bubbleTop, SpriteFrame, function (error, spriteFrame) {
            var _this3$bubbleArt;
            if (error || !spriteFrame || !((_this3$bubbleArt = _this3.bubbleArt) != null && _this3$bubbleArt.isValid)) return;
            bubbleSprite.spriteFrame = spriteFrame;
            _this3.bubbleArt.active = true;
            graphics.clear();
          });
          return this.bubbleNode;
        };
        _proto.updateBubble = function updateBubble(text, scale) {
          var _this$bubbleLabel$nod;
          if (!this.bubbleLabel || !this.bubbleNode) return;
          this.bubbleLabel.string = text;
          (_this$bubbleLabel$nod = this.bubbleLabel.node.getComponent(UITransform)) == null || _this$bubbleLabel$nod.setContentSize(scaleLayoutValue(152, scale), scaleLayoutValue(38, scale));
          this.bubbleNode.active = text.length > 0;
        };
        _proto.applyStateSprite = function applyStateSprite(state, scale) {
          var _this$artNode$getComp3,
            _this4 = this;
          if (!this.artNode) return;
          var sprite = (_this$artNode$getComp3 = this.artNode.getComponent(Sprite)) != null ? _this$artNode$getComp3 : this.artNode.addComponent(Sprite);
          this.artNode.active = false;
          resources.load(MASCOT_SPRITES[state], SpriteFrame, function (error, spriteFrame) {
            var _this4$artNode, _this4$artNode$getCom;
            if (error || !spriteFrame || !((_this4$artNode = _this4.artNode) != null && _this4$artNode.isValid)) return;
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            sprite.color = Color.WHITE;
            sprite.spriteFrame = spriteFrame;
            (_this4$artNode$getCom = _this4.artNode.getComponent(UITransform)) == null || _this4$artNode$getCom.setContentSize(scaleLayoutValue(68, scale), scaleLayoutValue(84, scale));
            _this4.artNode.active = true;
          });
        };
        return HulebuMascotGuide;
      }(Component)) || _class));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuMetaFlowUiCatalog.ts", ['cc', './HulebuV3UiCatalog.ts'], function (exports) {
  var cclegacy, HULEBU_V3_UI_VERSION, HULEBU_V3_UI_SPRITES;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      HULEBU_V3_UI_VERSION = module.HULEBU_V3_UI_VERSION;
      HULEBU_V3_UI_SPRITES = module.HULEBU_V3_UI_SPRITES;
    }],
    execute: function () {
      cclegacy._RF.push({}, "c68473oD8tMx4K22rsWjbHK", "HulebuMetaFlowUiCatalog", undefined);
      var HULEBU_META_FLOW_UI_VERSION = exports('HULEBU_META_FLOW_UI_VERSION', HULEBU_V3_UI_VERSION);
      var HULEBU_META_FLOW_UI = exports('HULEBU_META_FLOW_UI', {
        common: {
          primaryButton: HULEBU_V3_UI_SPRITES.buttons.confirm,
          secondaryButton: HULEBU_V3_UI_SPRITES.buttons.cancel,
          notePanel: HULEBU_V3_UI_SPRITES.t291.loginStatus
        },
        title: {
          brandPlaque: HULEBU_V3_UI_SPRITES.misc.titleBrand,
          jadeSeal: HULEBU_V3_UI_SPRITES.icons.amulet
        },
        lobby: {
          avatarFrame: HULEBU_V3_UI_SPRITES.mascot.avatarFrame,
          currencyPlaque: HULEBU_V3_UI_SPRITES.hud.currency,
          continuePanel: HULEBU_V3_UI_SPRITES.t291.lobbyContinue,
          progressTrack: HULEBU_V3_UI_SPRITES.hud.starProgress,
          mainEntry: HULEBU_V3_UI_SPRITES.t291.lobbyMainline,
          modesEntry: HULEBU_V3_UI_SPRITES.t291.lobbyModes,
          collectionEntry: HULEBU_V3_UI_SPRITES.t291.lobbyCollection,
          growthEntry: HULEBU_V3_UI_SPRITES.t291.lobbyGrowth,
          bottomNav: HULEBU_V3_UI_SPRITES.panels.bottomNav
        },
        modes: {
          entryPanel: HULEBU_V3_UI_SPRITES.cards.mode,
          stateTag: HULEBU_V3_UI_SPRITES.misc.rewardTag,
          mainIcon: HULEBU_V3_UI_SPRITES.modes.mainline,
          endlessIcon: HULEBU_V3_UI_SPRITES.modes.endless,
          dailyIcon: HULEBU_V3_UI_SPRITES.modes.daily,
          advancedIcon: HULEBU_V3_UI_SPRITES.modes.advanced,
          collectionIcon: HULEBU_V3_UI_SPRITES.t291.modeCollection
        },
        map: {
          chapterPlaque: HULEBU_V3_UI_SPRITES.map.chapterPlaque,
          starProgress: HULEBU_V3_UI_SPRITES.hud.starProgress,
          chapterSwitch: HULEBU_V3_UI_SPRITES.t291.chapterSwitch,
          pathSegment: HULEBU_V3_UI_SPRITES.map.pathSegment,
          nodeNormal: HULEBU_V3_UI_SPRITES.map.normal,
          nodeCurrent: HULEBU_V3_UI_SPRITES.t291.nodeCurrent,
          nodeLocked: HULEBU_V3_UI_SPRITES.t291.nodeLocked,
          nodeBoss: HULEBU_V3_UI_SPRITES.map.boss,
          starEmpty: HULEBU_V3_UI_SPRITES.t291.starEmpty,
          starFilled: HULEBU_V3_UI_SPRITES.t291.starFilled
        },
        result: {
          victorySeal: HULEBU_V3_UI_SPRITES.misc.victorySeal,
          failureSeal: HULEBU_V3_UI_SPRITES.misc.failureSeal,
          victoryTitle: HULEBU_V3_UI_SPRITES.t291.resultVictory,
          failureTitle: HULEBU_V3_UI_SPRITES.t291.resultFailure,
          statPlaque: HULEBU_V3_UI_SPRITES.panels.resultStats,
          suggestionPanel: HULEBU_V3_UI_SPRITES.t291.resultSuggestion,
          unlockRibbon: HULEBU_V3_UI_SPRITES.t291.resultUnlock,
          primaryButton: HULEBU_V3_UI_SPRITES.buttons.confirm,
          secondaryButton: HULEBU_V3_UI_SPRITES.buttons.cancel
        }
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuMountainGenerator.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, cclegacy;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        buildBlockerGraph: buildBlockerGraph,
        createMountainSkeleton: createMountainSkeleton,
        generateHulebuMountain: generateHulebuMountain,
        getHulebuMountainTemplateDefinition: getHulebuMountainTemplateDefinition,
        getInitialFreeNodeIds: getInitialFreeNodeIds,
        listHulebuMountainTemplateDefinitions: listHulebuMountainTemplateDefinitions,
        normalizeHulebuMountainGeneratorConfig: normalizeHulebuMountainGeneratorConfig
      });
      cclegacy._RF.push({}, "22565rNDgJHiLjV9tkkwF52", "HulebuMountainGenerator", undefined);
      var DEFAULT_OVERLAP_THRESHOLD = 0.10;
      var DEFAULT_TILE_SIZE = {
        width: 72,
        height: 98
      };
      var DEFAULT_COMBO_ORDER = ["peng", "chi", "gang", "hu"];
      var NUMERIC_SUITS = ["wan", "tiao", "tong"];
      var HONOR_RANKS = [1, 2, 3, 4, 5, 6, 7];
      var COMBO_SIZE = {
        chi: 3,
        peng: 3,
        gang: 4,
        hu: 8
      };
      var DEFAULT_TEMPLATE_PARAMETER_BOUNDS = {
        tileCount: {
          min: 1,
          max: 420
        },
        maxLayer: {
          min: 1,
          max: 8
        },
        entranceCount: {
          min: 4,
          max: 16
        },
        coreDepth: {
          min: 0,
          max: 1
        },
        branchSymmetry: {
          min: 0,
          max: 1
        },
        crossCoverRate: {
          min: 0,
          max: 1
        },
        decoyRate: {
          min: 0,
          max: 0.5
        },
        releaseDensity: {
          min: 0,
          max: 1
        },
        jitter: {
          min: 0,
          max: 1
        }
      };
      var HULEBU_MOUNTAIN_TEMPLATE_DEFINITIONS = {
        "center-tower": {
          id: "center-tower",
          label: "中心塔",
          family: "pressure",
          experienceTags: ["slot-pressure", "key-release", "visible-locked"],
          defaultParameters: {
            tileCount: 48,
            maxLayer: 6,
            entranceCount: 8,
            coreDepth: 0.75,
            branchSymmetry: 0.35,
            crossCoverRate: 0.28,
            decoyRate: 0.08,
            releaseDensity: 0.45,
            jitter: 0.35
          },
          parameterBounds: DEFAULT_TEMPLATE_PARAMETER_BOUNDS,
          getColumnWeight: function getColumnWeight(_ref) {
            var columnIndex = _ref.columnIndex,
              columnCount = _ref.columnCount;
            var center = (columnCount - 1) / 2;
            return 2.2 - Math.abs(columnIndex - center) / Math.max(1, center);
          },
          getColumnPosition: function getColumnPosition(_ref2) {
            var columnIndex = _ref2.columnIndex,
              columnCount = _ref2.columnCount;
            return getCenteredGridPosition(columnIndex, columnCount, {
              maxColumnsPerRow: 5,
              spacingX: 82,
              spacingY: 86
            });
          },
          getColumnRole: function getColumnRole(_ref3) {
            var columnIndex = _ref3.columnIndex,
              columnCount = _ref3.columnCount;
            var center = (columnCount - 1) / 2;
            return Math.abs(columnIndex - center) <= 1.5 ? "role:center-tower" : "role:outer-rim";
          }
        },
        "two-wings": {
          id: "two-wings",
          label: "双翼",
          family: "route",
          experienceTags: ["read-choice", "multi-route", "slot-pressure"],
          defaultParameters: {
            tileCount: 54,
            maxLayer: 6,
            entranceCount: 10,
            coreDepth: 0.45,
            branchSymmetry: 0.7,
            crossCoverRate: 0.2,
            decoyRate: 0.1,
            releaseDensity: 0.5,
            jitter: 0.35
          },
          parameterBounds: DEFAULT_TEMPLATE_PARAMETER_BOUNDS,
          getColumnWeight: function getColumnWeight(_ref4) {
            var columnIndex = _ref4.columnIndex,
              columnCount = _ref4.columnCount;
            var center = (columnCount - 1) / 2;
            return 1 + Math.abs(columnIndex - center) / Math.max(1, center);
          },
          getColumnPosition: function getColumnPosition(_ref5) {
            var columnIndex = _ref5.columnIndex;
            var wingSide = columnIndex % 2 === 0 ? -1 : 1;
            var wingIndex = Math.floor(columnIndex / 2);
            var row = Math.floor(wingIndex / 3);
            var col = wingIndex % 3;
            return {
              x: wingSide * (88 + col * 58),
              y: (row - 1) * 74 + (wingSide === -1 ? 10 : -10)
            };
          },
          getColumnRole: function getColumnRole(_ref6) {
            var columnIndex = _ref6.columnIndex;
            return columnIndex % 2 === 0 ? "role:left-wing" : "role:right-wing";
          }
        },
        cross: {
          id: "cross",
          label: "十字",
          family: "core",
          experienceTags: ["key-release", "multi-route", "slot-pressure"],
          defaultParameters: {
            tileCount: 54,
            maxLayer: 6,
            entranceCount: 8,
            coreDepth: 0.68,
            branchSymmetry: 0.5,
            crossCoverRate: 0.4,
            decoyRate: 0.12,
            releaseDensity: 0.62,
            jitter: 0.32
          },
          parameterBounds: DEFAULT_TEMPLATE_PARAMETER_BOUNDS,
          getColumnWeight: function getColumnWeight(_ref7) {
            var columnIndex = _ref7.columnIndex;
            if (columnIndex === 0) {
              return 2.4;
            }
            return 1.7 - Math.min(0.7, Math.floor((columnIndex - 1) / 4) * 0.18);
          },
          getColumnPosition: function getColumnPosition(_ref8) {
            var _directions$direction;
            var columnIndex = _ref8.columnIndex;
            if (columnIndex === 0) {
              return {
                x: 0,
                y: 0
              };
            }
            var directionIndex = (columnIndex - 1) % 4;
            var distance = Math.floor((columnIndex - 1) / 4) + 1;
            var spacing = 66;
            var directions = [{
              x: 0,
              y: -1
            }, {
              x: 1,
              y: 0
            }, {
              x: 0,
              y: 1
            }, {
              x: -1,
              y: 0
            }];
            var direction = (_directions$direction = directions[directionIndex]) != null ? _directions$direction : directions[0];
            return {
              x: direction.x * distance * spacing,
              y: direction.y * distance * spacing
            };
          },
          getColumnRole: function getColumnRole(_ref9) {
            var columnIndex = _ref9.columnIndex;
            if (columnIndex === 0) {
              return "role:cross-center";
            }
            return "role:cross-arm-" + (columnIndex - 1) % 4;
          }
        },
        ring: {
          id: "ring",
          label: "环形",
          family: "pressure",
          experienceTags: ["visible-locked", "read-choice", "slot-pressure"],
          defaultParameters: {
            tileCount: 54,
            maxLayer: 6,
            entranceCount: 9,
            coreDepth: 0.62,
            branchSymmetry: 0.6,
            crossCoverRate: 0.34,
            decoyRate: 0.12,
            releaseDensity: 0.48,
            jitter: 0.3
          },
          parameterBounds: DEFAULT_TEMPLATE_PARAMETER_BOUNDS,
          getColumnWeight: function getColumnWeight(_ref10) {
            var columnIndex = _ref10.columnIndex;
            return columnIndex % 4 === 0 ? 1.2 : 1.7;
          },
          getColumnPosition: function getColumnPosition(_ref11) {
            var columnIndex = _ref11.columnIndex,
              columnCount = _ref11.columnCount;
            var angle = Math.PI * 2 * columnIndex / Math.max(1, columnCount);
            var radiusX = 142;
            var radiusY = 92;
            return {
              x: round(Math.cos(angle) * radiusX),
              y: round(Math.sin(angle) * radiusY)
            };
          },
          getColumnRole: function getColumnRole(_ref12) {
            var columnIndex = _ref12.columnIndex;
            return columnIndex % 4 === 0 ? "role:ring-gate" : "role:ring-wall";
          }
        },
        "long-wall": {
          id: "long-wall",
          label: "长墙",
          family: "recovery",
          experienceTags: ["warmup", "reward-calm", "recovery"],
          defaultParameters: {
            tileCount: 48,
            maxLayer: 5,
            entranceCount: 12,
            coreDepth: 0.35,
            branchSymmetry: 0.8,
            crossCoverRate: 0.18,
            decoyRate: 0.06,
            releaseDensity: 0.72,
            jitter: 0.24
          },
          parameterBounds: DEFAULT_TEMPLATE_PARAMETER_BOUNDS,
          getColumnWeight: function getColumnWeight(_ref13) {
            var columnIndex = _ref13.columnIndex;
            return columnIndex % 3 === 0 ? 1.35 : 1.1;
          },
          getColumnPosition: function getColumnPosition(_ref14) {
            var columnIndex = _ref14.columnIndex,
              columnCount = _ref14.columnCount;
            var center = (columnCount - 1) / 2;
            return {
              x: (columnIndex - center) * 50,
              y: (columnIndex % 2 === 0 ? -1 : 1) * 5
            };
          },
          getColumnRole: function getColumnRole(_ref15) {
            var columnIndex = _ref15.columnIndex;
            return columnIndex % 3 === 0 ? "role:wall-release" : "role:wall-body";
          }
        },
        islands: {
          id: "islands",
          label: "岛屿",
          family: "recovery",
          experienceTags: ["multi-route", "recovery", "read-choice"],
          defaultParameters: {
            tileCount: 54,
            maxLayer: 5,
            entranceCount: 11,
            coreDepth: 0.42,
            branchSymmetry: 0.55,
            crossCoverRate: 0.16,
            decoyRate: 0.08,
            releaseDensity: 0.56,
            jitter: 0.38
          },
          parameterBounds: DEFAULT_TEMPLATE_PARAMETER_BOUNDS,
          getColumnWeight: function getColumnWeight(_ref16) {
            var columnIndex = _ref16.columnIndex;
            return columnIndex % 4 === 0 ? 1.55 : 1.25;
          },
          getColumnPosition: function getColumnPosition(_ref17) {
            var columnIndex = _ref17.columnIndex,
              parameters = _ref17.parameters;
            var islandCount = Math.max(3, Math.min(5, Math.round(parameters.entranceCount / 3)));
            var islandIndex = columnIndex % islandCount;
            var localIndex = Math.floor(columnIndex / islandCount);
            var angle = Math.PI * 2 * islandIndex / islandCount - Math.PI / 2;
            var centerX = Math.cos(angle) * 118;
            var centerY = Math.sin(angle) * 76;
            return {
              x: round(centerX + (localIndex % 2 === 0 ? -18 : 18)),
              y: round(centerY + Math.floor(localIndex / 2) * 24)
            };
          },
          getColumnRole: function getColumnRole(_ref18) {
            var columnIndex = _ref18.columnIndex,
              parameters = _ref18.parameters;
            var islandCount = Math.max(3, Math.min(5, Math.round(parameters.entranceCount / 3)));
            return "role:island-" + (columnIndex % islandCount + 1);
          }
        },
        canyon: {
          id: "canyon",
          label: "峡谷",
          family: "pressure",
          experienceTags: ["slot-pressure", "read-choice", "boss-pressure"],
          defaultParameters: {
            tileCount: 54,
            maxLayer: 6,
            entranceCount: 7,
            coreDepth: 0.7,
            branchSymmetry: 0.45,
            crossCoverRate: 0.38,
            decoyRate: 0.16,
            releaseDensity: 0.42,
            jitter: 0.3
          },
          parameterBounds: DEFAULT_TEMPLATE_PARAMETER_BOUNDS,
          getColumnWeight: function getColumnWeight(_ref19) {
            var columnIndex = _ref19.columnIndex;
            return columnIndex % 3 === 1 ? 1.1 : 1.9;
          },
          getColumnPosition: function getColumnPosition(_ref20) {
            var columnIndex = _ref20.columnIndex,
              columnCount = _ref20.columnCount;
            var row = Math.floor(columnIndex / 3);
            var lane = columnIndex % 3;
            var totalRows = Math.ceil(columnCount / 3);
            var x = lane === 0 ? -82 : lane === 1 ? 0 : 82;
            return {
              x: x,
              y: (row - (totalRows - 1) / 2) * 64
            };
          },
          getColumnRole: function getColumnRole(_ref21) {
            var columnIndex = _ref21.columnIndex;
            return columnIndex % 3 === 1 ? "role:canyon-path" : "role:canyon-wall";
          }
        },
        staircase: {
          id: "staircase",
          label: "阶梯",
          family: "core",
          experienceTags: ["warmup", "key-release", "recovery"],
          defaultParameters: {
            tileCount: 54,
            maxLayer: 6,
            entranceCount: 10,
            coreDepth: 0.52,
            branchSymmetry: 0.65,
            crossCoverRate: 0.24,
            decoyRate: 0.08,
            releaseDensity: 0.68,
            jitter: 0.26
          },
          parameterBounds: DEFAULT_TEMPLATE_PARAMETER_BOUNDS,
          getColumnWeight: function getColumnWeight(_ref22) {
            var columnIndex = _ref22.columnIndex,
              columnCount = _ref22.columnCount;
            return 1 + columnIndex / Math.max(1, columnCount - 1) * 0.9;
          },
          getColumnPosition: function getColumnPosition(_ref23) {
            var columnIndex = _ref23.columnIndex,
              columnCount = _ref23.columnCount;
            var center = (columnCount - 1) / 2;
            return {
              x: (columnIndex - center) * 58,
              y: (center - columnIndex) * 24
            };
          },
          getColumnRole: function getColumnRole(_ref24) {
            var columnIndex = _ref24.columnIndex;
            return columnIndex % 3 === 2 ? "role:stair-release" : "role:stair-step";
          }
        }
      };
      function listHulebuMountainTemplateDefinitions() {
        return Object.values(HULEBU_MOUNTAIN_TEMPLATE_DEFINITIONS);
      }
      function getHulebuMountainTemplateDefinition(templateId) {
        var definition = HULEBU_MOUNTAIN_TEMPLATE_DEFINITIONS[templateId];
        if (!definition) {
          throw new Error("Unknown Hulebu mountain template: " + templateId);
        }
        return definition;
      }
      function normalizeHulebuMountainGeneratorConfig(config) {
        var _ref25, _config$randomness, _config$templateParam, _ref26, _config$decoyRate, _config$templateParam2;
        var definition = getHulebuMountainTemplateDefinition(config.templateId);
        var requestedParameters = _extends({}, definition.defaultParameters, config.templateParameters, {
          tileCount: config.tileCount,
          maxLayer: config.maxLayer,
          jitter: (_ref25 = (_config$randomness = config.randomness) != null ? _config$randomness : (_config$templateParam = config.templateParameters) == null ? void 0 : _config$templateParam.jitter) != null ? _ref25 : definition.defaultParameters.jitter,
          decoyRate: (_ref26 = (_config$decoyRate = config.decoyRate) != null ? _config$decoyRate : (_config$templateParam2 = config.templateParameters) == null ? void 0 : _config$templateParam2.decoyRate) != null ? _ref26 : definition.defaultParameters.decoyRate
        });
        var templateParameters = clampTemplateParameters(requestedParameters, definition.parameterBounds);
        return _extends({}, config, {
          tileCount: templateParameters.tileCount,
          maxLayer: templateParameters.maxLayer,
          randomness: templateParameters.jitter,
          decoyRate: templateParameters.decoyRate,
          templateParameters: templateParameters
        });
      }
      function buildBlockerGraph(nodes, options) {
        var _options$overlapThres, _options$id, _options$templateId, _options$seed;
        if (options === void 0) {
          options = {};
        }
        var overlapThreshold = (_options$overlapThres = options.overlapThreshold) != null ? _options$overlapThres : DEFAULT_OVERLAP_THRESHOLD;
        var nextNodes = nodes.map(function (node) {
          return _extends({}, node, {
            blockedBy: [],
            blocks: []
          });
        });
        for (var _iterator = _createForOfIteratorHelperLoose(nextNodes), _step; !(_step = _iterator()).done;) {
          var lowerNode = _step.value;
          for (var _iterator3 = _createForOfIteratorHelperLoose(nextNodes), _step3; !(_step3 = _iterator3()).done;) {
            var higherNode = _step3.value;
            if (higherNode.layer <= lowerNode.layer) {
              continue;
            }
            if (getOverlapRatio(lowerNode, higherNode) <= overlapThreshold) {
              continue;
            }
            lowerNode.blockedBy.push(higherNode.id);
            higherNode.blocks.push(lowerNode.id);
          }
        }
        for (var _iterator2 = _createForOfIteratorHelperLoose(nextNodes), _step2; !(_step2 = _iterator2()).done;) {
          var node = _step2.value;
          node.blockedBy.sort();
          node.blocks.sort();
        }
        return {
          id: (_options$id = options.id) != null ? _options$id : "manual-skeleton",
          templateId: (_options$templateId = options.templateId) != null ? _options$templateId : "manual",
          seed: (_options$seed = options.seed) != null ? _options$seed : "manual",
          nodes: nextNodes,
          metrics: {
            tileCount: nextNodes.length,
            maxLayer: nextNodes.reduce(function (maxLayer, node) {
              return Math.max(maxLayer, node.layer);
            }, 0),
            initialFreeCount: nextNodes.filter(function (node) {
              return node.blockedBy.length === 0;
            }).length,
            coverEdgeCount: nextNodes.reduce(function (total, node) {
              return total + node.blocks.length;
            }, 0)
          }
        };
      }
      function createMountainSkeleton(config) {
        var _normalizedConfig$til, _normalizedConfig$ini;
        var normalizedConfig = normalizeHulebuMountainGeneratorConfig(config);
        var template = getHulebuMountainTemplateDefinition(normalizedConfig.templateId);
        var tileSize = (_normalizedConfig$til = normalizedConfig.tileSize) != null ? _normalizedConfig$til : DEFAULT_TILE_SIZE;
        var maxLayer = normalizedConfig.maxLayer;
        var tileCount = normalizedConfig.tileCount;
        var random = createSeededRandom(normalizedConfig.templateId + ":" + normalizedConfig.seed);
        var randomness = normalizedConfig.randomness;
        var initialFreeRange = (_normalizedConfig$ini = normalizedConfig.initialFreeRange) != null ? _normalizedConfig$ini : {
          min: Math.max(4, normalizedConfig.templateParameters.entranceCount - 2),
          max: normalizedConfig.templateParameters.entranceCount + 2
        };
        var columnCount = chooseColumnCount(tileCount, maxLayer, initialFreeRange);
        var depths = distributeDepths(columnCount, tileCount, maxLayer, template, normalizedConfig.templateParameters, random);
        var nodes = [];
        for (var columnIndex = 0; columnIndex < depths.length; columnIndex += 1) {
          var _depths$columnIndex;
          var depth = (_depths$columnIndex = depths[columnIndex]) != null ? _depths$columnIndex : 0;
          var basePosition = template.getColumnPosition({
            columnIndex: columnIndex,
            columnCount: columnCount,
            parameters: normalizedConfig.templateParameters
          });
          var jitterX = (random() - 0.5) * randomness * 16;
          var jitterY = (random() - 0.5) * randomness * 18;
          for (var layer = 0; layer < depth; layer += 1) {
            var stackOffset = layer * 4;
            nodes.push({
              id: "node-" + String(nodes.length + 1).padStart(3, "0"),
              x: round(basePosition.x + jitterX + stackOffset),
              y: round(basePosition.y + jitterY - stackOffset),
              layer: layer,
              width: tileSize.width,
              height: tileSize.height,
              tags: ["template:" + normalizedConfig.templateId, "column:" + String(columnIndex + 1).padStart(2, "0"), template.getColumnRole({
                columnIndex: columnIndex,
                columnCount: columnCount,
                parameters: normalizedConfig.templateParameters
              })]
            });
          }
        }
        var skeleton = buildBlockerGraph(nodes, {
          id: "hulebu-" + normalizedConfig.templateId + "-" + normalizedConfig.seed,
          templateId: normalizedConfig.templateId,
          seed: normalizedConfig.seed,
          overlapThreshold: normalizedConfig.overlapThreshold
        });
        return enforceInitialFreeMinimum(skeleton, initialFreeRange.min);
      }
      function enforceInitialFreeMinimum(skeleton, minFreeCount) {
        var freeCount = getInitialFreeNodeIds(skeleton).length;
        if (freeCount >= minFreeCount) {
          return skeleton;
        }
        var minX = Math.min.apply(Math, skeleton.nodes.map(function (node) {
          return node.x;
        }));
        var minY = Math.min.apply(Math, skeleton.nodes.map(function (node) {
          return node.y;
        }));
        var entranceColumns = 4;
        var releasedCount = 0;
        var candidates = skeleton.nodes.filter(function (node) {
          var _node$blockedBy;
          return ((_node$blockedBy = node.blockedBy) != null ? _node$blockedBy : []).length > 0;
        }).sort(function (left, right) {
          var _left$blockedBy$lengt, _left$blockedBy, _right$blockedBy$leng, _right$blockedBy;
          return left.layer - right.layer || ((_left$blockedBy$lengt = (_left$blockedBy = left.blockedBy) == null ? void 0 : _left$blockedBy.length) != null ? _left$blockedBy$lengt : 0) - ((_right$blockedBy$leng = (_right$blockedBy = right.blockedBy) == null ? void 0 : _right$blockedBy.length) != null ? _right$blockedBy$leng : 0);
        });
        var _loop = function _loop() {
          var node = _step4.value;
          if (freeCount >= minFreeCount) {
            return 1; // break
          }

          node.blockedBy = [];
          node.x = round(minX + releasedCount % entranceColumns * (node.width * 0.62));
          node.y = round(minY - node.height - Math.floor(releasedCount / entranceColumns) * (node.height * 0.22));
          node.layer = 0;
          for (var _iterator5 = _createForOfIteratorHelperLoose(skeleton.nodes), _step5; !(_step5 = _iterator5()).done;) {
            var _candidate$blocks, _candidate$blockedBy;
            var candidate = _step5.value;
            candidate.blocks = ((_candidate$blocks = candidate.blocks) != null ? _candidate$blocks : []).filter(function (blockedId) {
              return blockedId !== node.id;
            });
            candidate.blockedBy = ((_candidate$blockedBy = candidate.blockedBy) != null ? _candidate$blockedBy : []).filter(function (blockerId) {
              return blockerId !== node.id;
            });
          }
          releasedCount += 1;
          freeCount += 1;
        };
        for (var _iterator4 = _createForOfIteratorHelperLoose(candidates), _step4; !(_step4 = _iterator4()).done;) {
          if (_loop()) break;
        }
        return _extends({}, skeleton, {
          metrics: _extends({}, skeleton.metrics, {
            initialFreeCount: getInitialFreeNodeIds(skeleton).length,
            coverEdgeCount: skeleton.nodes.reduce(function (total, node) {
              var _node$blocks$length, _node$blocks;
              return total + ((_node$blocks$length = (_node$blocks = node.blocks) == null ? void 0 : _node$blocks.length) != null ? _node$blocks$length : 0);
            }, 0)
          })
        });
      }
      function generateHulebuMountain(config) {
        var normalizedConfig = normalizeHulebuMountainGeneratorConfig(config);
        var skeleton = createMountainSkeleton(normalizedConfig);
        var random = createSeededRandom("faces:" + normalizedConfig.templateId + ":" + normalizedConfig.seed);
        var solution = createSolutionTrace(skeleton, normalizedConfig);
        var assignment = assignFacesAlongSolution(solution, normalizedConfig, random);
        var experience = createExperienceReport(skeleton, solution, assignment, normalizedConfig);
        var levelTiles = skeleton.nodes.map(function (node) {
          var _assignment$facesByNo, _node$blockedBy2, _node$tags;
          var face = (_assignment$facesByNo = assignment.facesByNodeId[node.id]) != null ? _assignment$facesByNo : createNumberFace(random, 0);
          return {
            id: node.id,
            suit: face.suit,
            rank: face.rank,
            x: node.x,
            y: node.y,
            layer: node.layer,
            blockedBy: [].concat((_node$blockedBy2 = node.blockedBy) != null ? _node$blockedBy2 : []),
            location: "board",
            width: node.width,
            height: node.height,
            tags: [].concat((_node$tags = node.tags) != null ? _node$tags : [])
          };
        });
        return {
          skeleton: skeleton,
          solution: solution,
          assignment: assignment,
          experience: experience,
          levelTiles: levelTiles
        };
      }
      function getInitialFreeNodeIds(skeleton) {
        return skeleton.nodes.filter(function (node) {
          var _node$blockedBy3;
          return ((_node$blockedBy3 = node.blockedBy) != null ? _node$blockedBy3 : []).length === 0;
        }).map(function (node) {
          return node.id;
        });
      }
      function getOverlapRatio(baseNode, coverNode) {
        var baseLeft = baseNode.x - baseNode.width / 2;
        var baseRight = baseNode.x + baseNode.width / 2;
        var baseTop = baseNode.y - baseNode.height / 2;
        var baseBottom = baseNode.y + baseNode.height / 2;
        var coverLeft = coverNode.x - coverNode.width / 2;
        var coverRight = coverNode.x + coverNode.width / 2;
        var coverTop = coverNode.y - coverNode.height / 2;
        var coverBottom = coverNode.y + coverNode.height / 2;
        var overlapWidth = Math.max(0, Math.min(baseRight, coverRight) - Math.max(baseLeft, coverLeft));
        var overlapHeight = Math.max(0, Math.min(baseBottom, coverBottom) - Math.max(baseTop, coverTop));
        var baseArea = baseNode.width * baseNode.height;
        if (baseArea <= 0) {
          return 0;
        }
        return overlapWidth * overlapHeight / baseArea;
      }
      function createSolutionTrace(skeleton, config) {
        var comboOrder = normalizeComboOrder(config.comboOrder);
        var remainingNodeIds = new Set(skeleton.nodes.map(function (node) {
          return node.id;
        }));
        var totalNodeCount = skeleton.nodes.length;
        var initialFreeNodeIds = getAvailableNodeIds(skeleton, remainingNodeIds);
        var steps = [];
        var guard = totalNodeCount * 2;
        var _loop2 = function _loop2() {
            var _config$targetDifficu;
            guard -= 1;
            var availableBeforeIds = getAvailableNodeIds(skeleton, remainingNodeIds);
            var comboType = pickComboType(comboOrder, steps.length, remainingNodeIds.size, availableBeforeIds.length);
            var comboSize = COMBO_SIZE[comboType];
            if (availableBeforeIds.length === 0) {
              return 0; // break
            }

            var nodeIds = pickNodeIdsForCombo(skeleton, remainingNodeIds, comboSize);
            if (nodeIds.length < comboSize) {
              return 0; // break
            }

            var unavailableBefore = getUnavailableRemainingIds(skeleton, remainingNodeIds, availableBeforeIds);
            for (var _i = 0, _nodeIds = nodeIds; _i < _nodeIds.length; _i++) {
              var nodeId = _nodeIds[_i];
              remainingNodeIds["delete"](nodeId);
            }
            var availableAfterIds = getAvailableNodeIds(skeleton, remainingNodeIds);
            var phase = getRhythmPhase(totalNodeCount - remainingNodeIds.size, totalNodeCount);
            steps.push({
              stepIndex: steps.length + 1,
              comboType: comboType,
              nodeIds: nodeIds,
              phase: phase,
              availableBefore: availableBeforeIds.length,
              slotPressure: estimateSlotPressure(comboType, phase, (_config$targetDifficu = config.targetDifficulty) != null ? _config$targetDifficu : "normal"),
              unlockedNodeIds: availableAfterIds.filter(function (nodeId) {
                return unavailableBefore.has(nodeId);
              })
            });
          },
          _ret;
        while (remainingNodeIds.size > 0 && guard > 0) {
          _ret = _loop2();
          if (_ret === 0) break;
        }
        return {
          steps: steps,
          initialFreeNodeIds: initialFreeNodeIds,
          remainingNodeCount: remainingNodeIds.size,
          solvable: remainingNodeIds.size === 0
        };
      }
      function assignFacesAlongSolution(solution, config, random) {
        var _config$decoyRate2;
        var facesByNodeId = {};
        var comboHintGroups = [];
        for (var _iterator6 = _createForOfIteratorHelperLoose(solution.steps), _step6; !(_step6 = _iterator6()).done;) {
          var step = _step6.value;
          var faces = createFacePack(step.comboType, step.stepIndex, random);
          for (var index = 0; index < step.nodeIds.length; index += 1) {
            var nodeId = step.nodeIds[index];
            var face = faces[index];
            if (nodeId && face) {
              facesByNodeId[nodeId] = face;
            }
          }
          comboHintGroups.push({
            id: "combo-" + String(step.stepIndex).padStart(2, "0"),
            comboType: step.comboType,
            nodeIds: [].concat(step.nodeIds),
            phase: step.phase,
            labels: step.nodeIds.map(function (nodeId) {
              var _facesByNodeId$nodeId, _facesByNodeId$nodeId2;
              return (_facesByNodeId$nodeId = (_facesByNodeId$nodeId2 = facesByNodeId[nodeId]) == null ? void 0 : _facesByNodeId$nodeId2.label) != null ? _facesByNodeId$nodeId : "";
            })
          });
        }
        return {
          facesByNodeId: facesByNodeId,
          comboHintGroups: comboHintGroups,
          decoyNodeIds: chooseDecoyNodeIds(solution, (_config$decoyRate2 = config.decoyRate) != null ? _config$decoyRate2 : 0.08, random)
        };
      }
      function createExperienceReport(skeleton, solution, assignment, config) {
        var _normalizedConfig$tar;
        var normalizedConfig = normalizeHulebuMountainGeneratorConfig(config);
        var template = getHulebuMountainTemplateDefinition(normalizedConfig.templateId);
        var initialFreePenalty = Math.max(0, 14 - solution.initialFreeNodeIds.length) * 2;
        var layerPressure = skeleton.metrics.maxLayer * 8;
        var coverPressure = Math.round(skeleton.metrics.coverEdgeCount / Math.max(1, skeleton.metrics.tileCount) * 24);
        var score = clamp(Math.round(layerPressure + coverPressure + initialFreePenalty), 1, 100);
        var slotPressures = solution.steps.map(function (step) {
          return step.slotPressure;
        });
        var peakSlotPressure = Math.max.apply(Math, [0].concat(slotPressures));
        var averageSlotPressure = slotPressures.length > 0 ? round(slotPressures.reduce(function (total, pressure) {
          return total + pressure;
        }, 0) / slotPressures.length) : 0;
        var phaseCounts = createEmptyPhaseCounts();
        var recommendations = [];
        var validators = createValidatorResults(skeleton, solution, {
          peak: peakSlotPressure,
          average: averageSlotPressure
        });
        for (var _iterator7 = _createForOfIteratorHelperLoose(solution.steps), _step7; !(_step7 = _iterator7()).done;) {
          var step = _step7.value;
          phaseCounts[step.phase] += 1;
        }
        if (solution.initialFreeNodeIds.length > 12) {
          recommendations.push("初始可点窗口偏大，后续接 Cocos 时可增加跨列遮挡或减少外圈浅层列。");
        } else {
          recommendations.push("初始可点窗口已被压住，适合作为偏羊了个羊的读牌压力起点。");
        }
        if (peakSlotPressure >= 7) {
          recommendations.push("存在高槽压步骤，适合保留为中后段决策峰值。");
        }
        if (assignment.decoyNodeIds.length > 0) {
          recommendations.push("已插入干扰节点，后续应在试玩中确认干扰是诱导选择而不是纯死局感。");
        }
        if (!solution.solvable) {
          recommendations.push("理论路径未完整走通，需要降低遮挡密度或调整组合包顺序。");
        }
        return {
          template: {
            id: template.id,
            label: template.label,
            family: template.family,
            experienceTags: [].concat(template.experienceTags),
            parameterSnapshot: _extends({}, normalizedConfig.templateParameters)
          },
          validators: validators,
          windowCurve: createWindowCurve(solution),
          releaseEvents: createReleaseEvents(solution),
          difficulty: {
            target: (_normalizedConfig$tar = normalizedConfig.targetDifficulty) != null ? _normalizedConfig$tar : "normal",
            score: score,
            grade: score >= 78 ? "expert" : score >= 58 ? "hard" : score >= 36 ? "normal" : "easy",
            tileCount: skeleton.metrics.tileCount,
            maxLayer: skeleton.metrics.maxLayer,
            initialFreeCount: solution.initialFreeNodeIds.length,
            coverEdgeCount: skeleton.metrics.coverEdgeCount,
            solutionStepCount: solution.steps.length
          },
          rhythm: {
            phaseCounts: phaseCounts,
            releaseStepIndices: getStepIndicesByPhase(solution, "release"),
            pressureStepIndices: getStepIndicesByPhase(solution, "pressure"),
            climaxStepIndices: getStepIndicesByPhase(solution, "climax")
          },
          slotPressure: {
            peak: peakSlotPressure,
            average: averageSlotPressure,
            dangerStepIndices: solution.steps.filter(function (step) {
              return step.slotPressure >= 7;
            }).map(function (step) {
              return step.stepIndex;
            })
          },
          decoys: {
            count: assignment.decoyNodeIds.length,
            nodeIds: [].concat(assignment.decoyNodeIds)
          },
          comboHints: {
            count: assignment.comboHintGroups.length,
            huCandidateStepIndices: solution.steps.filter(function (step) {
              return step.comboType === "hu";
            }).map(function (step) {
              return step.stepIndex;
            }),
            manualDecisionStepIndices: solution.steps.filter(function (step) {
              return step.comboType === "chi" || step.comboType === "gang" || step.comboType === "hu";
            }).map(function (step) {
              return step.stepIndex;
            })
          },
          recommendations: recommendations
        };
      }
      function createEmptyPhaseCounts() {
        return {
          warmup: 0,
          pressure: 0,
          release: 0,
          climax: 0
        };
      }
      function getStepIndicesByPhase(solution, phase) {
        return solution.steps.filter(function (step) {
          return step.phase === phase;
        }).map(function (step) {
          return step.stepIndex;
        });
      }
      function createValidatorResults(skeleton, solution, slotPressure) {
        var averageWindow = solution.steps.length > 0 ? round(solution.steps.reduce(function (total, step) {
          return total + step.availableBefore;
        }, 0) / solution.steps.length) : solution.initialFreeNodeIds.length;
        var coverDensity = round(skeleton.metrics.coverEdgeCount / Math.max(1, skeleton.metrics.tileCount));
        return {
          solvable: {
            passed: solution.remainingNodeCount === 0,
            value: solution.remainingNodeCount === 0,
            expected: "理论解法应清空全部节点"
          },
          initialWindow: {
            passed: solution.initialFreeNodeIds.length >= 4 && solution.initialFreeNodeIds.length <= 16,
            value: solution.initialFreeNodeIds.length,
            expected: "初始可点窗口应落在 4-16"
          },
          averageWindow: {
            passed: averageWindow >= 4,
            value: averageWindow,
            expected: "平均可点窗口不低于 4"
          },
          coverDensity: {
            passed: coverDensity >= 0.25 && coverDensity <= 4,
            value: coverDensity,
            expected: "遮挡边密度应避免接近平铺或过度混乱"
          },
          peakSlotPressure: {
            passed: slotPressure.peak <= 8,
            value: slotPressure.peak,
            expected: "最大槽压不超过 8 格主槽上限"
          }
        };
      }
      function createWindowCurve(solution) {
        return [solution.initialFreeNodeIds.length].concat(solution.steps.map(function (step) {
          return Math.max(0, step.availableBefore + step.unlockedNodeIds.length - step.nodeIds.length);
        }));
      }
      function createReleaseEvents(solution) {
        return solution.steps.filter(function (step) {
          return step.unlockedNodeIds.length > 0;
        }).map(function (step) {
          return {
            stepIndex: step.stepIndex,
            unlockedNodeIds: [].concat(step.unlockedNodeIds),
            releasedCount: step.unlockedNodeIds.length
          };
        });
      }
      function getAvailableNodeIds(skeleton, remainingNodeIds) {
        return skeleton.nodes.filter(function (node) {
          return remainingNodeIds.has(node.id);
        }).filter(function (node) {
          var _node$blockedBy4;
          return ((_node$blockedBy4 = node.blockedBy) != null ? _node$blockedBy4 : []).every(function (blockerId) {
            return !remainingNodeIds.has(blockerId);
          });
        }).map(function (node) {
          return node.id;
        });
      }
      function getUnavailableRemainingIds(skeleton, remainingNodeIds, availableNodeIds) {
        var available = new Set(availableNodeIds);
        return new Set(skeleton.nodes.filter(function (node) {
          return remainingNodeIds.has(node.id) && !available.has(node.id);
        }).map(function (node) {
          return node.id;
        }));
      }
      function pickComboType(comboOrder, stepIndex, remainingCount, availableCount) {
        var _comboOrder, _ref27, _orderedCandidates$fi;
        var desiredType = (_comboOrder = comboOrder[stepIndex % comboOrder.length]) != null ? _comboOrder : "peng";
        if (canUseCombo(desiredType, remainingCount, availableCount)) {
          return desiredType;
        }
        var orderedCandidates = [].concat(comboOrder.slice(stepIndex % comboOrder.length), comboOrder.slice(0, stepIndex % comboOrder.length));
        return (_ref27 = (_orderedCandidates$fi = orderedCandidates.find(function (comboType) {
          return canUseCombo(comboType, remainingCount, availableCount);
        })) != null ? _orderedCandidates$fi : orderedCandidates.find(function (comboType) {
          return COMBO_SIZE[comboType] <= availableCount;
        })) != null ? _ref27 : "peng";
      }
      function canUseCombo(comboType, remainingCount, availableCount) {
        var size = COMBO_SIZE[comboType];
        return availableCount > 0 && size <= remainingCount && canComposeComboRemainder(remainingCount - size);
      }
      function canComposeComboRemainder(remainingCount) {
        if (remainingCount === 0) {
          return true;
        }
        var reachable = new Set([0]);
        for (var total = 0; total <= remainingCount; total += 1) {
          if (!reachable.has(total)) {
            continue;
          }
          for (var _i2 = 0, _Object$values = Object.values(COMBO_SIZE); _i2 < _Object$values.length; _i2++) {
            var size = _Object$values[_i2];
            if (total + size <= remainingCount) {
              reachable.add(total + size);
            }
          }
        }
        return reachable.has(remainingCount);
      }
      function pickNodeIdsForCombo(skeleton, remainingNodeIds, comboSize) {
        var pickedNodeIds = [];
        var localRemainingNodeIds = new Set(remainingNodeIds);
        var _loop3 = function _loop3() {
          var available = new Set(getAvailableNodeIds(skeleton, localRemainingNodeIds));
          var _skeleton$nodes$filte = skeleton.nodes.filter(function (node) {
              return available.has(node.id);
            }).sort(function (left, right) {
              var _right$blocks$length, _right$blocks, _left$blocks$length, _left$blocks;
              var blockDelta = ((_right$blocks$length = (_right$blocks = right.blocks) == null ? void 0 : _right$blocks.length) != null ? _right$blocks$length : 0) - ((_left$blocks$length = (_left$blocks = left.blocks) == null ? void 0 : _left$blocks.length) != null ? _left$blocks$length : 0);
              if (blockDelta !== 0) {
                return blockDelta;
              }
              var layerDelta = right.layer - left.layer;
              if (layerDelta !== 0) {
                return layerDelta;
              }
              return left.id.localeCompare(right.id);
            }),
            bestNode = _skeleton$nodes$filte[0];
          if (!bestNode) {
            return 1; // break
          }

          pickedNodeIds.push(bestNode.id);
          localRemainingNodeIds["delete"](bestNode.id);
        };
        while (pickedNodeIds.length < comboSize) {
          if (_loop3()) break;
        }
        return pickedNodeIds;
      }
      function getRhythmPhase(removedCount, totalCount) {
        var progress = removedCount / Math.max(1, totalCount);
        if (progress < 0.22) {
          return "warmup";
        }
        if (progress < 0.66) {
          return "pressure";
        }
        if (progress < 0.84) {
          return "release";
        }
        return "climax";
      }
      function estimateSlotPressure(comboType, phase, targetDifficulty) {
        var phaseBase = {
          warmup: 3,
          pressure: 6,
          release: 4,
          climax: 6
        };
        var difficultyDelta = targetDifficulty === "hard" ? 1 : targetDifficulty === "easy" ? -1 : 0;
        var comboDelta = comboType === "hu" ? 2 : comboType === "gang" ? 1 : 0;
        return clamp(phaseBase[phase] + difficultyDelta + comboDelta, 1, 8);
      }
      function createFacePack(comboType, stepIndex, random) {
        if (comboType === "chi") {
          var _NUMERIC_SUITS;
          var suit = (_NUMERIC_SUITS = NUMERIC_SUITS[stepIndex % NUMERIC_SUITS.length]) != null ? _NUMERIC_SUITS : "wan";
          var startRank = toMahjongRank(1 + Math.floor(random() * 7));
          return [createFace(suit, startRank), createFace(suit, toMahjongRank(startRank + 1)), createFace(suit, toMahjongRank(startRank + 2))];
        }
        if (comboType === "hu") {
          var _NUMERIC_SUITS2;
          var chiSuit = (_NUMERIC_SUITS2 = NUMERIC_SUITS[stepIndex % NUMERIC_SUITS.length]) != null ? _NUMERIC_SUITS2 : "wan";
          var chiStart = toMahjongRank(1 + Math.floor(random() * 7));
          var pengFace = createNumberFace(random, stepIndex);
          var pairFace = createHonorFace(stepIndex);
          return [createFace(chiSuit, chiStart), createFace(chiSuit, toMahjongRank(chiStart + 1)), createFace(chiSuit, toMahjongRank(chiStart + 2)), pengFace, pengFace, pengFace, pairFace, pairFace];
        }
        var face = comboType === "peng" && stepIndex % 4 === 0 ? createHonorFace(stepIndex) : createNumberFace(random, stepIndex);
        return Array.from({
          length: COMBO_SIZE[comboType]
        }, function () {
          return face;
        });
      }
      function createNumberFace(random, salt) {
        var _NUMERIC_SUITS3;
        var suit = (_NUMERIC_SUITS3 = NUMERIC_SUITS[salt % NUMERIC_SUITS.length]) != null ? _NUMERIC_SUITS3 : "wan";
        var rank = toMahjongRank(1 + Math.floor(random() * 9));
        return createFace(suit, rank);
      }
      function createHonorFace(salt) {
        var _HONOR_RANKS;
        return createFace("honor", (_HONOR_RANKS = HONOR_RANKS[salt % HONOR_RANKS.length]) != null ? _HONOR_RANKS : 1);
      }
      function createFace(suit, rank) {
        return {
          suit: suit,
          rank: rank,
          label: getFaceLabel(suit, rank)
        };
      }
      function getFaceLabel(suit, rank) {
        if (suit === "honor") {
          var _labels$rank;
          var labels = {
            1: "东",
            2: "南",
            3: "西",
            4: "北",
            5: "中",
            6: "发",
            7: "白"
          };
          return (_labels$rank = labels[rank]) != null ? _labels$rank : "\u5B57" + rank;
        }
        var suitLabels = {
          wan: "万",
          tiao: "条",
          tong: "筒"
        };
        return "" + rank + suitLabels[suit];
      }
      function chooseDecoyNodeIds(solution, decoyRate, random) {
        var candidates = solution.steps.filter(function (step) {
          return step.phase === "pressure" || step.phase === "climax";
        }).flatMap(function (step) {
          return step.nodeIds;
        });
        var decoyCount = Math.min(candidates.length, Math.round(solution.initialFreeNodeIds.length * clamp(decoyRate, 0, 0.5) * 3));
        var picked = new Set();
        while (picked.size < decoyCount && picked.size < candidates.length) {
          var index = Math.floor(random() * candidates.length);
          var candidate = candidates[index];
          if (candidate) {
            picked.add(candidate);
          }
        }
        return [].concat(picked).sort();
      }
      function normalizeComboOrder(comboOrder) {
        var normalized = (comboOrder != null && comboOrder.length ? comboOrder : DEFAULT_COMBO_ORDER).filter(function (comboType, index, source) {
          return comboType in COMBO_SIZE && source.indexOf(comboType) === index;
        });
        return normalized.length > 0 ? normalized : DEFAULT_COMBO_ORDER;
      }
      function toMahjongRank(rank) {
        return clamp(Math.round(rank), 1, 9);
      }
      function chooseColumnCount(tileCount, maxLayer, initialFreeRange) {
        var capacityMinimum = Math.ceil(tileCount / maxLayer);
        var ideal = Math.round(tileCount / Math.max(4, maxLayer - 1));
        return Math.min(tileCount, Math.max(capacityMinimum, clamp(ideal, initialFreeRange.min, initialFreeRange.max)));
      }
      function distributeDepths(columnCount, tileCount, maxLayer, template, parameters, random) {
        var depths = Array.from({
          length: columnCount
        }, function () {
          return 1;
        });
        var remaining = tileCount - columnCount;
        while (remaining > 0) {
          var _depths$pickedIndex;
          var candidates = depths.map(function (depth, index) {
            return {
              depth: depth,
              index: index,
              weight: template.getColumnWeight({
                columnIndex: index,
                columnCount: columnCount,
                parameters: parameters
              })
            };
          }).filter(function (candidate) {
            return candidate.depth < maxLayer;
          });
          if (candidates.length === 0) {
            break;
          }
          var pickedIndex = pickWeightedIndex(candidates, random);
          depths[pickedIndex] = ((_depths$pickedIndex = depths[pickedIndex]) != null ? _depths$pickedIndex : 0) + 1;
          remaining -= 1;
        }
        return depths;
      }
      function pickWeightedIndex(candidates, random) {
        var _candidates$index, _candidates;
        var totalWeight = candidates.reduce(function (total, candidate) {
          return total + candidate.weight;
        }, 0);
        var cursor = random() * totalWeight;
        for (var _iterator8 = _createForOfIteratorHelperLoose(candidates), _step8; !(_step8 = _iterator8()).done;) {
          var candidate = _step8.value;
          cursor -= candidate.weight;
          if (cursor <= 0) {
            return candidate.index;
          }
        }
        return (_candidates$index = (_candidates = candidates[candidates.length - 1]) == null ? void 0 : _candidates.index) != null ? _candidates$index : 0;
      }
      function getCenteredGridPosition(columnIndex, columnCount, options) {
        var columnsPerRow = Math.min(options.maxColumnsPerRow, Math.ceil(Math.sqrt(columnCount + 2)));
        var row = Math.floor(columnIndex / columnsPerRow);
        var col = columnIndex % columnsPerRow;
        var totalRows = Math.ceil(columnCount / columnsPerRow);
        return {
          x: (col - (columnsPerRow - 1) / 2) * options.spacingX,
          y: (row - (totalRows - 1) / 2) * options.spacingY
        };
      }
      function clampTemplateParameters(parameters, bounds) {
        return {
          tileCount: Math.round(clamp(parameters.tileCount, bounds.tileCount.min, bounds.tileCount.max)),
          maxLayer: Math.round(clamp(parameters.maxLayer, bounds.maxLayer.min, bounds.maxLayer.max)),
          entranceCount: Math.round(clamp(parameters.entranceCount, bounds.entranceCount.min, bounds.entranceCount.max)),
          coreDepth: clamp(parameters.coreDepth, bounds.coreDepth.min, bounds.coreDepth.max),
          branchSymmetry: clamp(parameters.branchSymmetry, bounds.branchSymmetry.min, bounds.branchSymmetry.max),
          crossCoverRate: clamp(parameters.crossCoverRate, bounds.crossCoverRate.min, bounds.crossCoverRate.max),
          decoyRate: clamp(parameters.decoyRate, bounds.decoyRate.min, bounds.decoyRate.max),
          releaseDensity: clamp(parameters.releaseDensity, bounds.releaseDensity.min, bounds.releaseDensity.max),
          jitter: clamp(parameters.jitter, bounds.jitter.min, bounds.jitter.max)
        };
      }
      function createSeededRandom(seed) {
        var state = 2166136261;
        for (var index = 0; index < seed.length; index += 1) {
          state ^= seed.charCodeAt(index);
          state = Math.imul(state, 16777619);
        }
        return function () {
          state += 0x6d2b79f5;
          var value = state;
          value = Math.imul(value ^ value >>> 15, value | 1);
          value ^= value + Math.imul(value ^ value >>> 7, value | 61);
          return ((value ^ value >>> 14) >>> 0) / 4294967296;
        };
      }
      function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
      }
      function round(value) {
        return Math.round(value * 100) / 100;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuPortraitLayout.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports('resolveHulebuPortraitZones', resolveHulebuPortraitZones);
      cclegacy._RF.push({}, "a95e8NbdlBC+ZB6lJycEmDl", "HulebuPortraitLayout", undefined);
      function scaled(value, scale) {
        return Math.round(value * scale);
      }

      /** Fixed portrait bands, measured from the bottom of the Cocos UI canvas. */
      function resolveHulebuPortraitZones(layout) {
        var scale = layout.scale;
        var slotY = scaled(Math.max(64, layout.cssHeight * 0.07), scale);
        var reserveY = slotY + scaled(62, scale);
        var comboY = slotY + scaled(130, scale);
        var riverY = comboY + scaled(52, scale);
        var meldY = riverY + scaled(76, scale);
        var topPlaqueY = layout.height - scaled(58, scale);
        return {
          topPlaqueY: topPlaqueY,
          slotY: slotY,
          reserveY: reserveY,
          comboY: comboY,
          riverY: riverY,
          meldY: meldY,
          tableTop: scaled(108, scale),
          tableBottom: comboY + scaled(42, scale)
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuRuntimeState.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './HulebuLevelConfig.ts', './HulebuPortraitLayout.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, cclegacy, getHulebuRunArchetypeConfig, getHulebuSpecialEventConfig, resolveHulebuPortraitZones;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      getHulebuRunArchetypeConfig = module.getHulebuRunArchetypeConfig;
      getHulebuSpecialEventConfig = module.getHulebuSpecialEventConfig;
    }, function (module) {
      resolveHulebuPortraitZones = module.resolveHulebuPortraitZones;
    }],
    execute: function () {
      exports({
        applyHulebuRewardToRunState: applyHulebuRewardToRunState,
        applyHulebuSpecialEventToLevelState: applyHulebuSpecialEventToLevelState,
        assertValidHulebuRuntimeSnapshot: assertValidHulebuRuntimeSnapshot,
        createHulebuLevelModifierState: createHulebuLevelModifierState,
        createHulebuMetaUpgradeState: createHulebuMetaUpgradeState,
        createHulebuRunArchetypeState: createHulebuRunArchetypeState,
        createHulebuRunRewardState: createHulebuRunRewardState,
        mergeHulebuLevelModifierStates: mergeHulebuLevelModifierStates,
        normalizeHulebuRuntimeSnapshot: normalizeHulebuRuntimeSnapshot
      });
      cclegacy._RF.push({}, "04f89VoAk5G7522h2v0dxSR", "HulebuRuntimeState", undefined);
      var SUIT_LABELS = {
        wan: "万",
        tiao: "条",
        tong: "筒",
        honor: ""
      };
      var HONOR_LABELS = {
        1: "东",
        2: "南",
        3: "西",
        4: "北",
        5: "中",
        6: "发",
        7: "白"
      };
      var COMBO_TYPES = ["hu", "gang", "peng", "chi", "bugang"];
      var BOSS_PROGRESS_COMBO_TYPES = ["hu", "gang", "peng", "chi", "bugang"];
      var BOSS_PROGRESS_SUITS = ["wan", "tiao", "tong", "honor"];
      var DEFAULT_RIVER_LIMIT = 2;
      var KONG_SHAKE_LOOSE_COUNT = 2;
      var HU_SHAKE_LOOSE_COUNT = 3;
      var LOOSE_TILE_START_X = 210;
      var LOOSE_TILE_START_Y = 64;
      var LOOSE_TILE_GAP_X = 58;
      var LOOSE_TILE_GAP_Y = 76;
      var MAX_HISTORY_LENGTH = 12;
      function createHulebuRunRewardState() {
        return {
          reserveBonus: 0,
          shieldBonus: 0,
          firstProtect: false,
          startingCoins: 0,
          toolBonus: {
            shuffle: 0,
            undo: 0,
            discard: 0,
            vision: 0
          },
          scoreBonus: createEmptyComboCounts(),
          pickedRewards: []
        };
      }
      function createHulebuLevelModifierState() {
        return {
          activeEventIds: [],
          coinBonus: 0,
          toolBonus: {
            shuffle: 0,
            undo: 0,
            discard: 0,
            vision: 0
          },
          toolLocks: {}
        };
      }
      function createHulebuMetaUpgradeState() {
        return {
          reserveBonus: 0,
          shieldBonus: 0,
          toolBonus: 0,
          riverBonus: 0,
          startingCoins: 0,
          visionBonus: 0
        };
      }
      function createHulebuRunArchetypeState(archetypeId) {
        var _config$effect$starti, _config$effect$toolBo, _config$effect$toolBo2, _config$effect$toolBo3, _config$effect$toolBo4, _config$effect$toolBo5, _config$effect$toolBo6, _config$effect$toolBo7, _config$effect$toolBo8;
        if (archetypeId === void 0) {
          archetypeId = "peng";
        }
        var config = getHulebuRunArchetypeConfig(archetypeId);
        return {
          archetypeId: config.id,
          label: config.name,
          startingCoins: (_config$effect$starti = config.effect.startingCoins) != null ? _config$effect$starti : 0,
          toolBonus: {
            shuffle: (_config$effect$toolBo = (_config$effect$toolBo2 = config.effect.toolBonus) == null ? void 0 : _config$effect$toolBo2.shuffle) != null ? _config$effect$toolBo : 0,
            undo: (_config$effect$toolBo3 = (_config$effect$toolBo4 = config.effect.toolBonus) == null ? void 0 : _config$effect$toolBo4.undo) != null ? _config$effect$toolBo3 : 0,
            discard: (_config$effect$toolBo5 = (_config$effect$toolBo6 = config.effect.toolBonus) == null ? void 0 : _config$effect$toolBo6.discard) != null ? _config$effect$toolBo5 : 0,
            vision: (_config$effect$toolBo7 = (_config$effect$toolBo8 = config.effect.toolBonus) == null ? void 0 : _config$effect$toolBo8.vision) != null ? _config$effect$toolBo7 : 0
          },
          scoreBonus: _extends({}, createEmptyComboCounts(), config.effect.scoreBonus)
        };
      }
      function applyHulebuSpecialEventToLevelState(currentState, eventId) {
        var eventConfig = getHulebuSpecialEventConfig(eventId);
        var nextState = cloneLevelModifierState(currentState);
        nextState.activeEventIds.push(eventId);
        if (!eventConfig) {
          return nextState;
        }
        if (eventConfig.effect.type === "coin") {
          nextState.coinBonus += eventConfig.effect.amount;
        } else if (eventConfig.effect.type === "tool") {
          nextState.toolBonus[eventConfig.effect.tool] += eventConfig.effect.amount;
        } else if (eventConfig.effect.type === "forbid_tool") {
          nextState.toolLocks[eventConfig.effect.tool] = true;
        }
        return nextState;
      }
      function mergeHulebuLevelModifierStates(baseState, nextState) {
        return {
          activeEventIds: [].concat(baseState.activeEventIds, nextState.activeEventIds),
          coinBonus: baseState.coinBonus + nextState.coinBonus,
          toolBonus: {
            shuffle: baseState.toolBonus.shuffle + nextState.toolBonus.shuffle,
            undo: baseState.toolBonus.undo + nextState.toolBonus.undo,
            discard: baseState.toolBonus.discard + nextState.toolBonus.discard,
            vision: baseState.toolBonus.vision + nextState.toolBonus.vision
          },
          toolLocks: _extends({}, baseState.toolLocks, nextState.toolLocks)
        };
      }
      function applyHulebuRewardToRunState(currentState, rewardId) {
        var nextState = cloneRunRewardState(currentState);
        nextState.pickedRewards.push(rewardId);
        if (rewardId === "reserve_plus_1") {
          nextState.reserveBonus += 1;
        } else if (rewardId === "shield_plus_1") {
          nextState.shieldBonus += 1;
        } else if (rewardId === "first_protect_shield") {
          nextState.firstProtect = true;
          nextState.shieldBonus += 1;
        } else if (rewardId === "undo_plus_1") {
          nextState.toolBonus.undo += 1;
        } else if (rewardId === "vision_plus_1") {
          nextState.toolBonus.vision += 1;
        } else if (rewardId === "shuffle_plus_1") {
          nextState.toolBonus.shuffle += 1;
        } else if (rewardId === "coin_plus_20") {
          nextState.startingCoins += 20;
        } else if (rewardId === "chi_score_plus_8") {
          nextState.scoreBonus.chi += 8;
        } else if (rewardId === "peng_score_plus_10") {
          nextState.scoreBonus.peng += 10;
        } else if (rewardId === "gang_score_plus_25") {
          nextState.scoreBonus.gang += 25;
          nextState.scoreBonus.bugang += 25;
        } else if (rewardId === "advanced_east_probe") {
          nextState.toolBonus.vision += 1;
          nextState.scoreBonus.chi += 6;
        } else if (rewardId === "advanced_east_flow") {
          nextState.toolBonus.discard += 1;
          nextState.scoreBonus.hu += 18;
        } else if (rewardId === "advanced_south_river_guard") {
          nextState.toolBonus.discard += 1;
          nextState.shieldBonus += 1;
        } else if (rewardId === "advanced_south_stable_table") {
          nextState.reserveBonus += 1;
          nextState.scoreBonus.peng += 8;
        } else if (rewardId === "advanced_west_trial_audit") {
          nextState.toolBonus.undo += 1;
          nextState.scoreBonus.gang += 18;
          nextState.scoreBonus.bugang += 18;
        } else if (rewardId === "advanced_west_tail_gate") {
          nextState.firstProtect = true;
          nextState.shieldBonus += 1;
        } else if (rewardId === "advanced_north_kong_tide") {
          nextState.scoreBonus.gang += 30;
          nextState.scoreBonus.bugang += 30;
          nextState.startingCoins += 10;
        } else if (rewardId === "advanced_north_stable_life") {
          nextState.firstProtect = true;
          nextState.shieldBonus += 2;
          nextState.startingCoins += 20;
        }
        return nextState;
      }
      function scaleLayoutValue(value, scale) {
        return Math.round(value * scale);
      }
      function cloneRunRewardState(state) {
        return {
          reserveBonus: state.reserveBonus,
          shieldBonus: state.shieldBonus,
          firstProtect: state.firstProtect,
          startingCoins: state.startingCoins,
          toolBonus: _extends({}, state.toolBonus),
          scoreBonus: _extends({}, state.scoreBonus),
          pickedRewards: [].concat(state.pickedRewards)
        };
      }
      function cloneLevelModifierState(state) {
        return {
          activeEventIds: [].concat(state.activeEventIds),
          coinBonus: state.coinBonus,
          toolBonus: _extends({}, state.toolBonus),
          toolLocks: _extends({}, state.toolLocks)
        };
      }
      function cloneMetaUpgradeState(state) {
        return _extends({}, state);
      }
      function cloneRunArchetypeState(state) {
        return {
          archetypeId: state.archetypeId,
          label: state.label,
          startingCoins: state.startingCoins,
          toolBonus: _extends({}, state.toolBonus),
          scoreBonus: _extends({}, state.scoreBonus)
        };
      }
      var HulebuRuntimeState = exports('HulebuRuntimeState', /*#__PURE__*/function () {
        function HulebuRuntimeState(level, runRewards, levelModifiers, metaUpgrades, runArchetype) {
          if (runRewards === void 0) {
            runRewards = createHulebuRunRewardState();
          }
          if (levelModifiers === void 0) {
            levelModifiers = createHulebuLevelModifierState();
          }
          if (metaUpgrades === void 0) {
            metaUpgrades = createHulebuMetaUpgradeState();
          }
          if (runArchetype === void 0) {
            runArchetype = createHulebuRunArchetypeState();
          }
          this.level = void 0;
          this.runRewards = void 0;
          this.levelModifiers = void 0;
          this.metaUpgrades = void 0;
          this.runArchetype = void 0;
          this.tiles = void 0;
          this.slot = void 0;
          this.reserve = void 0;
          this.river = [];
          this.openMelds = [];
          this.comboCounts = createEmptyComboCounts();
          this.suitComboCounts = createEmptySuitCounts();
          this.riverLimit = DEFAULT_RIVER_LIMIT;
          this.looseMountainDropIndex = 0;
          this.tools = void 0;
          this.history = [];
          this.score = 0;
          this.coins = 0;
          this.level = level;
          this.runRewards = cloneRunRewardState(runRewards);
          this.levelModifiers = cloneLevelModifierState(levelModifiers);
          this.metaUpgrades = cloneMetaUpgradeState(metaUpgrades);
          this.runArchetype = cloneRunArchetypeState(runArchetype);
          this.tiles = level.tiles.map(function (tile) {
            return _extends({}, tile, {
              blockedBy: [].concat(tile.blockedBy)
            });
          });
          this.slot = [].concat(level.initialSlotOrder);
          this.reserve = [].concat(level.initialReserveOrder);
          this.riverLimit = Math.min(2, DEFAULT_RIVER_LIMIT + this.metaUpgrades.riverBonus);
          this.tools = this.createEffectiveTools();
          this.coins = this.runRewards.startingCoins + this.levelModifiers.coinBonus + this.metaUpgrades.startingCoins + this.runArchetype.startingCoins;
        }
        HulebuRuntimeState.fromSnapshot = function fromSnapshot(level, snapshot, runRewards, levelModifiers, metaUpgrades, runArchetype) {
          if (runRewards === void 0) {
            runRewards = createHulebuRunRewardState();
          }
          if (levelModifiers === void 0) {
            levelModifiers = createHulebuLevelModifierState();
          }
          if (metaUpgrades === void 0) {
            metaUpgrades = createHulebuMetaUpgradeState();
          }
          if (runArchetype === void 0) {
            runArchetype = createHulebuRunArchetypeState();
          }
          var runtimeState = new HulebuRuntimeState(level, runRewards, levelModifiers, metaUpgrades, runArchetype);
          runtimeState.restoreSnapshot(snapshot);
          if (Array.isArray(snapshot.history)) {
            runtimeState.history = snapshot.history.slice(-MAX_HISTORY_LENGTH).map(function (historySnapshot) {
              return cloneRuntimeCoreSnapshot(historySnapshot);
            });
          } else {
            runtimeState.history = [];
            runtimeState.tools.undo = 0;
          }
          return runtimeState;
        };
        var _proto = HulebuRuntimeState.prototype;
        _proto.moveTileToSlot = function moveTileToSlot(tileId) {
          if (this.isBoardCleared()) {
            return false;
          }
          var tile = this.findTile(tileId);
          if (!tile || tile.location !== "board" || this.isTileBlocked(tileId) || this.slot.length >= this.level.defaults.slotLimit) {
            return false;
          }
          this.pushHistory();
          tile.location = "slot";
          this.slot.push(tileId);
          return true;
        };
        _proto.executeComboByKey = function executeComboByKey(candidateKey) {
          var _this = this;
          if (!candidateKey) {
            return false;
          }
          var candidate = this.getComboCandidates().find(function (item) {
            return item.key === candidateKey;
          });
          if (!candidate) {
            return false;
          }
          this.pushHistory();
          if (candidate.type === "bugang") {
            this.recordBossProgress(candidate);
            this.applySupplementalGang(candidate);
            this.openMountainByAction(KONG_SHAKE_LOOSE_COUNT);
            this.score += this.getComboScore(candidate.type);
            this.coins += 6;
            this.clearHistoryAfterCombo();
            return true;
          }
          this.recordBossProgress(candidate);
          candidate.tileIds.forEach(function (tileId) {
            var tile = _this.findTile(tileId);
            if (tile) {
              tile.location = "removed";
            }
          });
          this.slot = this.slot.filter(function (tileId) {
            return candidate.tileIds.indexOf(tileId) === -1;
          });
          this.recordOpenMeld(candidate);
          if (candidate.type === "hu") {
            this.cleanRiverAfterHu();
            this.openMountainByAction(HU_SHAKE_LOOSE_COUNT);
          }
          if (candidate.type === "gang") {
            this.openMountainByAction(KONG_SHAKE_LOOSE_COUNT);
          }
          this.score += this.getComboScore(candidate.type);
          this.coins += candidate.type === "gang" ? 6 : 3;
          this.clearHistoryAfterCombo();
          return true;
        };
        _proto.discardSlotTile = function discardSlotTile(slotIndex) {
          if (!this.canUseRiverDiscard()) {
            return false;
          }
          var tileId = this.slot[slotIndex];
          var tile = tileId ? this.findTile(tileId) : null;
          if (!tile || tile.location !== "slot") {
            return false;
          }
          this.pushHistory();
          this.slot.splice(slotIndex, 1);
          tile.location = "river";
          this.river.push(tileId);
          this.tools.discard = Math.max(0, this.tools.discard - 1);
          return true;
        };
        _proto.canUseDiscardTool = function canUseDiscardTool() {
          return this.canUseRiverDiscard();
        };
        _proto.useShuffleTool = function useShuffleTool() {
          if (this.isBoardCleared() || this.tools.shuffle <= 0) {
            return false;
          }
          var boardTiles = this.tiles.filter(function (tile) {
            return tile.location === "board";
          });
          if (boardTiles.length < 2) {
            return false;
          }
          this.pushHistory();
          this.tools.shuffle -= 1;
          var faces = boardTiles.map(function (tile) {
            return {
              suit: tile.suit,
              rank: tile.rank
            };
          });
          var rotatedFaces = [].concat(faces.slice(1), [faces[0]]);
          boardTiles.forEach(function (tile, index) {
            tile.suit = rotatedFaces[index].suit;
            tile.rank = rotatedFaces[index].rank;
          });
          return true;
        };
        _proto.useUndoTool = function useUndoTool() {
          if (this.tools.undo <= 0 || this.history.length === 0) {
            return false;
          }
          var remainingUndo = this.tools.undo - 1;
          var snapshot = this.history.pop();
          if (!snapshot) {
            return false;
          }
          this.restoreSnapshot(snapshot);
          this.tools.undo = remainingUndo;
          return true;
        };
        _proto.isBoardCleared = function isBoardCleared() {
          return this.tiles.every(function (tile) {
            return tile.location !== "board";
          });
        };
        _proto.isLevelCleared = function isLevelCleared() {
          return this.isBoardCleared() && this.isBossGoalComplete();
        };
        _proto.isDeadlocked = function isDeadlocked() {
          return !this.isBoardCleared() && this.slot.length >= this.level.defaults.slotLimit && this.getComboCandidates().length === 0 && !this.canUseRiverDiscard();
        };
        _proto.getLevelConfig = function getLevelConfig() {
          return this.level;
        };
        _proto.getLevelOrder = function getLevelOrder() {
          return this.level.order;
        };
        _proto.getRewardChoices = function getRewardChoices() {
          return this.level.rewardPool.slice(0, 3);
        };
        _proto.exportSnapshot = function exportSnapshot() {
          return _extends({}, this.createCoreSnapshot(), {
            history: this.history.map(function (historySnapshot) {
              return cloneRuntimeCoreSnapshot(historySnapshot);
            })
          });
        };
        _proto.toSceneModel = function toSceneModel(layout) {
          var _layout$scale,
            _layout$cssHeight,
            _this2 = this;
          var layoutScale = Math.max(0.72, Math.min(1, (_layout$scale = layout.scale) != null ? _layout$scale : 1));
          var screenWidth = Math.max(320, Math.round(layout.width / layoutScale));
          var screenHeight = Math.max(568, Math.round(layout.height / layoutScale));
          var configCenterX = 310;
          var configCenterY = 180;
          var boardCenterX = scaleLayoutValue(screenWidth / 2, layoutScale);
          var boardCenterY = scaleLayoutValue(screenHeight * 0.56, layoutScale);
          var boardTiles = this.tiles.filter(function (tile) {
            return tile.location === "board";
          });
          var configuredTilesById = new Map(this.level.tiles.map(function (tile) {
            return [tile.id, tile];
          }));
          var isLooseTile = function isLooseTile(tile) {
            var configuredTile = configuredTilesById.get(tile.id);
            return Boolean(configuredTile) && (tile.x !== configuredTile.x || tile.y !== configuredTile.y || tile.layer !== configuredTile.layer);
          };
          var mountainTiles = boardTiles.filter(function (tile) {
            return !isLooseTile(tile);
          });
          var looseTiles = boardTiles.filter(isLooseTile).sort(function (left, right) {
            return left.y - right.y || left.x - right.x || left.id.localeCompare(right.id);
          });
          var looseIndexById = new Map(looseTiles.map(function (tile, index) {
            return [tile.id, index];
          }));
          var boardXs = mountainTiles.length > 0 ? mountainTiles.map(function (tile) {
            return tile.x;
          }) : [configCenterX];
          var boardYs = mountainTiles.length > 0 ? mountainTiles.map(function (tile) {
            return tile.y;
          }) : [configCenterY];
          var configWidth = Math.max(1, Math.max.apply(Math, boardXs) - Math.min.apply(Math, boardXs));
          var configHeight = Math.max(1, Math.max.apply(Math, boardYs) - Math.min.apply(Math, boardYs));
          var fittedBoardScale = Math.min((screenWidth - 92) / (configWidth + 52), screenHeight * 0.38 / (configHeight + 70));
          var densityScaleFloor = boardTiles.length <= 48 ? 0.92 : boardTiles.length <= 96 ? 0.78 : 0.62;
          var boardScale = Math.min(1.05, Math.max(densityScaleFloor, fittedBoardScale)) * layoutScale;
          var boardVisualScale = Math.min(1.45, Math.max(1, boardScale / (0.62 * layoutScale)));
          var portraitZones = resolveHulebuPortraitZones({
            width: layout.width,
            height: layout.height,
            cssHeight: (_layout$cssHeight = layout.cssHeight) != null ? _layout$cssHeight : screenHeight,
            scale: layoutScale
          });
          var looseStartX = scaleLayoutValue(screenWidth - 210, layoutScale);
          var looseStartY = portraitZones.meldY - scaleLayoutValue(8, layoutScale);
          return {
            boardNodes: boardTiles.sort(function (a, b) {
              return Number(isLooseTile(a)) - Number(isLooseTile(b)) || a.layer - b.layer || a.id.localeCompare(b.id);
            }).map(function (tile) {
              var looseIndex = looseIndexById.get(tile.id);
              var isLoose = looseIndex !== undefined;
              var blocked = isLoose ? false : _this2.isTileBlocked(tile.id);
              var looseColumn = isLoose ? looseIndex % 5 : 0;
              var looseRow = isLoose ? Math.floor(looseIndex / 5) : 0;
              return {
                name: "Tile_" + tile.id,
                tileId: tile.id,
                label: _this2.getTileLabel(tile),
                position: {
                  x: isLoose ? looseStartX + scaleLayoutValue(looseColumn * 40, layoutScale) : Math.round(boardCenterX + (tile.x - configCenterX) * boardScale),
                  y: isLoose ? looseStartY + scaleLayoutValue(looseRow * 48, layoutScale) : Math.round(boardCenterY - (tile.y - configCenterY) * boardScale)
                },
                zIndex: isLoose ? 1000 + looseIndex : tile.layer * 100,
                interactable: !blocked,
                dimmed: blocked,
                prefabKey: "tile." + tile.suit + "." + tile.rank,
                sourcePackage: _this2.level.id,
                stackDepth: isLoose ? 1 : tile.layer + 1,
                visualScale: isLoose ? 1 : boardVisualScale,
                displayZone: isLoose ? "loose" : "mountain"
              };
            }),
            slotNodes: this.createCells("Slot", this.slot, this.level.defaults.slotLimit),
            reserveNodes: this.createCells("Reserve", this.reserve, this.getReserveLimit()),
            openMeldNodes: this.openMelds.map(function (meld, index) {
              return {
                name: "OpenMeld_" + index,
                index: index,
                type: meld.type,
                label: meld.label,
                tileKey: meld.tileKey,
                tileIds: [].concat(meld.tileIds),
                count: meld.count,
                prefabKey: _this2.getPrefabKeyByTileKey(meld.tileKey)
              };
            }),
            riverNodes: this.createRiverCells(),
            comboControls: this.getComboControls(),
            hud: {
              boardRemainingText: "\u4F59\u724C " + this.tiles.filter(function (tile) {
                return tile.location === "board";
              }).length,
              slotStatusText: this.getSlotStatusText(),
              scoreText: "\u5206 " + this.score,
              coinsText: "\u94DC\u94B1 " + this.coins + " / \u62A4 " + this.getShieldCount(),
              toolText: "\u6D17 " + this.tools.shuffle + " / \u64A4 " + this.tools.undo + " / \u6253 " + this.tools.discard + " / \u770B " + this.tools.vision + " / \u6CB3 " + this.riverLimit + " / \u6D41 " + this.runArchetype.label + " / \u5956 " + this.runRewards.pickedRewards.length + " / \u4E8B " + this.levelModifiers.activeEventIds.length,
              tileCounter: this.getBoardTileCounter(),
              bossText: this.getBossHudText()
            }
          };
        };
        _proto.getComboControls = function getComboControls() {
          var candidates = this.getComboCandidates();
          return COMBO_TYPES.map(function (combo) {
            var _matching$0$key, _matching$;
            var matching = candidates.filter(function (candidate) {
              return candidate.type === combo;
            });
            return {
              name: "Combo_" + combo[0].toUpperCase() + combo.slice(1),
              combo: combo,
              interactable: matching.length > 0,
              badgeText: String(matching.length),
              candidateKey: (_matching$0$key = (_matching$ = matching[0]) == null ? void 0 : _matching$.key) != null ? _matching$0$key : null
            };
          });
        };
        _proto.getComboCandidateOptions = function getComboCandidateOptions(combo) {
          var _this3 = this;
          return this.getComboCandidates().filter(function (candidate) {
            return candidate.type === combo;
          }).map(function (candidate) {
            return {
              type: candidate.type,
              key: candidate.key,
              tileIds: [].concat(candidate.tileIds),
              labels: candidate.tileIds.map(function (tileId) {
                return _this3.findTile(tileId);
              }).filter(function (tile) {
                return Boolean(tile);
              }).map(function (tile) {
                return _this3.getTileLabel(tile);
              }),
              prefabKeys: candidate.tileIds.map(function (tileId) {
                return _this3.findTile(tileId);
              }).filter(function (tile) {
                return Boolean(tile);
              }).map(function (tile) {
                return _this3.getPrefabKeyByTileKey(tile.suit + "-" + tile.rank);
              })
            };
          });
        };
        _proto.createCells = function createCells(prefix, tileIds, capacity) {
          var _this4 = this;
          return Array.from({
            length: capacity
          }, function (_, index) {
            var _tileIds$index;
            var tileId = (_tileIds$index = tileIds[index]) != null ? _tileIds$index : null;
            var tile = tileId ? _this4.findTile(tileId) : null;
            return {
              name: prefix + "_" + index,
              index: index,
              tileId: tileId,
              label: tile ? _this4.getTileLabel(tile) : null,
              occupied: Boolean(tile),
              prefabKey: tile ? "tile." + tile.suit + "." + tile.rank : null
            };
          });
        };
        _proto.getComboCandidates = function getComboCandidates() {
          var _this5 = this;
          var candidates = [];
          var slotTiles = this.slot.map(function (tileId) {
            return _this5.findTile(tileId);
          }).filter(function (tile) {
            return Boolean(tile);
          });
          if (slotTiles.length === this.level.defaults.slotLimit && this.canHu(slotTiles)) {
            candidates.push(this.makeCandidate("hu", slotTiles));
          }
          var groups = new Map();
          slotTiles.forEach(function (tile) {
            var _groups$get;
            var key = tile.suit + "-" + tile.rank;
            var group = (_groups$get = groups.get(key)) != null ? _groups$get : [];
            group.push(tile);
            groups.set(key, group);
          });
          groups.forEach(function (group) {
            if (group.length >= 4) {
              candidates.push(_this5.makeCandidate("gang", group.slice(0, 4)));
            }
            if (group.length >= 3) {
              candidates.push(_this5.makeCandidate("peng", group.slice(0, 3)));
            }
          });
          this.openMelds.forEach(function (meld) {
            if (meld.type !== "peng") {
              return;
            }
            var tile = slotTiles.find(function (slotTile) {
              return slotTile.suit + "-" + slotTile.rank === meld.tileKey;
            });
            if (tile) {
              candidates.push(_this5.makeCandidate("bugang", [tile]));
            }
          });
          var _loop = function _loop() {
            var suit = _arr[_i];
            var _loop2 = function _loop2(rank) {
              var first = slotTiles.find(function (tile) {
                return tile.suit === suit && tile.rank === rank;
              });
              var second = slotTiles.find(function (tile) {
                return tile.suit === suit && tile.rank === rank + 1;
              });
              var third = slotTiles.find(function (tile) {
                return tile.suit === suit && tile.rank === rank + 2;
              });
              if (first && second && third) {
                candidates.push(_this5.makeCandidate("chi", [first, second, third]));
              }
            };
            for (var rank = 1; rank <= 7; rank += 1) {
              _loop2(rank);
            }
          };
          for (var _i = 0, _arr = ["wan", "tiao", "tong"]; _i < _arr.length; _i++) {
            _loop();
          }
          return candidates;
        };
        _proto.canHu = function canHu(tiles) {
          var counts = new Map();
          tiles.forEach(function (tile) {
            var _counts$get;
            var key = tile.suit + "-" + tile.rank;
            counts.set(key, ((_counts$get = counts.get(key)) != null ? _counts$get : 0) + 1);
          });
          for (var _iterator = _createForOfIteratorHelperLoose(counts), _step; !(_step = _iterator()).done;) {
            var _step$value = _step.value,
              key = _step$value[0],
              count = _step$value[1];
            if (count < 2) {
              continue;
            }
            var nextCounts = new Map(counts);
            nextCounts.set(key, count - 2);
            if (this.canMakeMelds(nextCounts, 2)) {
              return true;
            }
          }
          return false;
        };
        _proto.canMakeMelds = function canMakeMelds(counts, meldsRemaining) {
          if (meldsRemaining === 0) {
            return [].concat(counts.values()).every(function (count) {
              return count === 0;
            });
          }
          var entry = [].concat(counts.entries()).find(function (_ref) {
            var count = _ref[1];
            return count > 0;
          });
          if (!entry) {
            return false;
          }
          var key = entry[0],
            count = entry[1];
          if (count >= 3) {
            var nextCounts = new Map(counts);
            nextCounts.set(key, count - 3);
            if (this.canMakeMelds(nextCounts, meldsRemaining - 1)) {
              return true;
            }
          }
          var _key$split = key.split("-"),
            suit = _key$split[0],
            rankText = _key$split[1];
          var rank = Number(rankText);
          if (suit !== "honor" && rank <= 7) {
            var _counts$get2, _counts$get3;
            var second = suit + "-" + (rank + 1);
            var third = suit + "-" + (rank + 2);
            if (((_counts$get2 = counts.get(second)) != null ? _counts$get2 : 0) > 0 && ((_counts$get3 = counts.get(third)) != null ? _counts$get3 : 0) > 0) {
              var _nextCounts$get, _nextCounts$get2;
              var _nextCounts = new Map(counts);
              _nextCounts.set(key, count - 1);
              _nextCounts.set(second, ((_nextCounts$get = _nextCounts.get(second)) != null ? _nextCounts$get : 0) - 1);
              _nextCounts.set(third, ((_nextCounts$get2 = _nextCounts.get(third)) != null ? _nextCounts$get2 : 0) - 1);
              if (this.canMakeMelds(_nextCounts, meldsRemaining - 1)) {
                return true;
              }
            }
          }
          return false;
        };
        _proto.makeCandidate = function makeCandidate(type, tiles) {
          return {
            type: type,
            tileIds: tiles.map(function (tile) {
              return tile.id;
            }),
            key: type + ":" + tiles.map(function (tile) {
              return tile.id;
            }).sort().join(",")
          };
        };
        _proto.getComboScore = function getComboScore(combo) {
          if (combo === "hu") {
            return 120 + this.runRewards.scoreBonus.hu + this.runArchetype.scoreBonus.hu;
          }
          if (combo === "gang" || combo === "bugang") {
            return 50 + this.runRewards.scoreBonus[combo] + this.runArchetype.scoreBonus[combo];
          }
          return combo === "peng" ? 20 + this.runRewards.scoreBonus.peng + this.runArchetype.scoreBonus.peng : 10 + this.runRewards.scoreBonus.chi + this.runArchetype.scoreBonus.chi;
        };
        _proto.getSlotStatusText = function getSlotStatusText() {
          if (this.isBoardCleared()) {
            return this.isBossGoalComplete() ? "牌山已清空" : "Boss目标未完成";
          }
          if (this.getComboCandidates().length > 0) {
            return "可消除";
          }
          if (this.slot.length >= this.level.defaults.slotLimit) {
            return this.canUseRiverDiscard() ? "槽位已满：点击河牌救场" : "槽位已满：请先消除组合";
          }
          return "\u69FD\u4F4D " + this.slot.length + "/" + this.level.defaults.slotLimit;
        };
        _proto.canUseRiverDiscard = function canUseRiverDiscard() {
          var _this6 = this;
          return !this.isBoardCleared() && this.tools.discard > 0 && this.river.length < this.riverLimit && this.slot.some(function (tileId) {
            var _this6$findTile;
            return ((_this6$findTile = _this6.findTile(tileId)) == null ? void 0 : _this6$findTile.location) === "slot";
          });
        };
        _proto.getReserveLimit = function getReserveLimit() {
          return this.level.defaults.reserveLimit + this.runRewards.reserveBonus + this.metaUpgrades.reserveBonus;
        };
        _proto.getShieldCount = function getShieldCount() {
          return this.level.defaults.shields + this.runRewards.shieldBonus + this.metaUpgrades.shieldBonus;
        };
        _proto.createEffectiveTools = function createEffectiveTools() {
          var _this7 = this;
          var tools = {
            shuffle: this.level.defaults.tools.shuffle + this.runRewards.toolBonus.shuffle,
            undo: this.level.defaults.tools.undo + this.runRewards.toolBonus.undo,
            discard: this.level.defaults.tools.discard + this.runRewards.toolBonus.discard,
            vision: this.level.defaults.tools.vision + this.runRewards.toolBonus.vision
          };
          tools.shuffle += this.runArchetype.toolBonus.shuffle;
          tools.undo += this.runArchetype.toolBonus.undo;
          tools.discard += this.runArchetype.toolBonus.discard;
          tools.vision += this.runArchetype.toolBonus.vision;
          tools.shuffle += this.metaUpgrades.toolBonus;
          tools.undo += this.metaUpgrades.toolBonus;
          tools.discard += this.metaUpgrades.toolBonus;
          tools.vision += this.metaUpgrades.toolBonus + this.metaUpgrades.visionBonus;
          tools.shuffle += this.levelModifiers.toolBonus.shuffle;
          tools.undo += this.levelModifiers.toolBonus.undo;
          tools.discard += this.levelModifiers.toolBonus.discard;
          tools.vision += this.levelModifiers.toolBonus.vision;
          Object.keys(this.levelModifiers.toolLocks).forEach(function (tool) {
            if (_this7.levelModifiers.toolLocks[tool]) {
              tools[tool] = 0;
            }
          });
          tools.shuffle = Math.max(0, tools.shuffle);
          tools.undo = Math.max(0, tools.undo);
          tools.discard = Math.max(0, tools.discard);
          tools.vision = Math.max(0, tools.vision);
          return tools;
        };
        _proto.createRiverCells = function createRiverCells() {
          var _this8 = this;
          return Array.from({
            length: this.riverLimit
          }, function (_, index) {
            var _this8$river$index;
            var tileId = (_this8$river$index = _this8.river[index]) != null ? _this8$river$index : null;
            var tile = tileId ? _this8.findTile(tileId) : null;
            return {
              name: "River_" + index,
              index: index,
              tileId: tileId,
              label: tile ? _this8.getTileLabel(tile) : null,
              occupied: Boolean(tile),
              prefabKey: tile ? "tile." + tile.suit + "." + tile.rank : null
            };
          });
        };
        _proto.recordOpenMeld = function recordOpenMeld(candidate) {
          if (candidate.type !== "peng" && candidate.type !== "gang") {
            return;
          }
          var tile = this.findTile(candidate.tileIds[0]);
          if (!tile) {
            return;
          }
          this.openMelds.push({
            type: candidate.type,
            tileKey: tile.suit + "-" + tile.rank,
            label: this.getTileLabel(tile),
            tileIds: [].concat(candidate.tileIds),
            count: candidate.tileIds.length
          });
        };
        _proto.applySupplementalGang = function applySupplementalGang(candidate) {
          var tile = this.findTile(candidate.tileIds[0]);
          if (!tile) {
            return;
          }
          var tileKey = tile.suit + "-" + tile.rank;
          var meld = this.openMelds.find(function (item) {
            return item.type === "peng" && item.tileKey === tileKey;
          });
          if (!meld) {
            return;
          }
          tile.location = "removed";
          this.slot = this.slot.filter(function (tileId) {
            return tileId !== tile.id;
          });
          meld.type = "bugang";
          meld.tileIds = [].concat(meld.tileIds, [tile.id]);
          meld.count = 4;
        };
        _proto.cleanRiverAfterHu = function cleanRiverAfterHu() {
          var tileId = this.river.shift();
          if (!tileId) {
            return;
          }
          var tile = this.findTile(tileId);
          if (tile) {
            tile.location = "removed";
          }
        };
        _proto.openMountainByAction = function openMountainByAction(count) {
          var _this9 = this;
          var targets = this.getOpenMountainTargets().slice(0, count);
          this.releaseMountainBlockers(targets);
          targets.forEach(function (tile) {
            return _this9.shakeLooseMountainTile(tile);
          });
          return targets;
        };
        _proto.getOpenMountainTargets = function getOpenMountainTargets() {
          var _this10 = this;
          var boardTiles = this.tiles.filter(function (tile) {
            return tile.location === "board";
          });
          return boardTiles.filter(function (tile) {
            return boardTiles.some(function (target) {
              return target.id !== tile.id && target.blockedBy.includes(tile.id) && _this10.isTileBlocked(target.id);
            });
          }).sort(function (a, b) {
            return b.layer - a.layer || a.id.localeCompare(b.id);
          });
        };
        _proto.releaseMountainBlockers = function releaseMountainBlockers(targets) {
          var targetIds = new Set(targets.map(function (tile) {
            return tile.id;
          }));
          this.tiles.forEach(function (tile) {
            tile.blockedBy = tile.blockedBy.filter(function (blockerId) {
              return !targetIds.has(blockerId);
            });
          });
        };
        _proto.shakeLooseMountainTile = function shakeLooseMountainTile(tile) {
          var dropIndex = this.looseMountainDropIndex;
          this.looseMountainDropIndex += 1;
          var column = dropIndex % 4;
          var row = Math.floor(dropIndex / 4);
          tile.location = "board";
          tile.blockedBy = [];
          tile.layer = 0;
          tile.x = LOOSE_TILE_START_X + column * LOOSE_TILE_GAP_X;
          tile.y = LOOSE_TILE_START_Y + row * LOOSE_TILE_GAP_Y;
        };
        _proto.pushHistory = function pushHistory() {
          this.history.push(this.createCoreSnapshot());
          if (this.history.length > MAX_HISTORY_LENGTH) {
            this.history.shift();
          }
        };
        _proto.createCoreSnapshot = function createCoreSnapshot() {
          return cloneRuntimeCoreSnapshot({
            tiles: this.tiles,
            slot: this.slot,
            reserve: this.reserve,
            river: this.river,
            openMelds: this.openMelds,
            comboCounts: this.comboCounts,
            suitComboCounts: this.suitComboCounts,
            looseMountainDropIndex: this.looseMountainDropIndex,
            score: this.score,
            coins: this.coins,
            tools: this.tools
          });
        };
        _proto.restoreSnapshot = function restoreSnapshot(snapshot) {
          this.tiles = snapshot.tiles.map(function (tile) {
            return _extends({}, tile, {
              blockedBy: [].concat(tile.blockedBy)
            });
          });
          this.slot = [].concat(snapshot.slot);
          this.reserve = [].concat(snapshot.reserve);
          this.river = [].concat(snapshot.river);
          this.openMelds = snapshot.openMelds.map(function (meld) {
            return _extends({}, meld, {
              tileIds: [].concat(meld.tileIds)
            });
          });
          this.comboCounts = _extends({}, snapshot.comboCounts);
          this.suitComboCounts = _extends({}, snapshot.suitComboCounts);
          this.looseMountainDropIndex = snapshot.looseMountainDropIndex;
          this.score = snapshot.score;
          this.coins = snapshot.coins;
          this.tools = _extends({}, snapshot.tools);
        };
        _proto.recordBossProgress = function recordBossProgress(candidate) {
          var _this11 = this;
          this.comboCounts[candidate.type] += 1;
          var suits = new Set();
          candidate.tileIds.forEach(function (tileId) {
            var tile = _this11.findTile(tileId);
            if (tile) {
              suits.add(tile.suit);
            }
          });
          suits.forEach(function (suit) {
            _this11.suitComboCounts[suit] += 1;
          });
        };
        _proto.isBossGoalComplete = function isBossGoalComplete() {
          var _this12 = this;
          return this.getBossGoals().every(function (goal) {
            return _this12.getBossGoalCurrentValue(goal) >= _this12.getBossGoalTargetValue(goal);
          });
        };
        _proto.getBossHudText = function getBossHudText() {
          var _this13 = this,
            _this$level$bossVaria,
            _this$level$bossVaria2;
          var goals = this.getBossGoals();
          if (goals.length === 0) {
            return "";
          }
          var completeCount = goals.filter(function (goal) {
            return _this13.getBossGoalCurrentValue(goal) >= _this13.getBossGoalTargetValue(goal);
          }).length;
          var summary = goals.slice(0, 3).map(function (goal) {
            return _this13.getBossGoalLabel(goal) + " " + _this13.getBossGoalCurrentValue(goal) + "/" + _this13.getBossGoalTargetValue(goal);
          }).join(" · ");
          var variantName = (_this$level$bossVaria = (_this$level$bossVaria2 = this.level.bossVariant) == null ? void 0 : _this$level$bossVaria2.name) != null ? _this$level$bossVaria : "Boss";
          return variantName + " " + completeCount + "/" + goals.length + " \xB7 " + summary;
        };
        _proto.getBossGoals = function getBossGoals() {
          var _this$level$bossGoals;
          return (_this$level$bossGoals = this.level.bossGoals) != null ? _this$level$bossGoals : [];
        };
        _proto.getBossGoalCurrentValue = function getBossGoalCurrentValue(goal) {
          var _this14 = this;
          if (goal.type === "combo_count") {
            var _this$comboCounts$goa;
            return (_this$comboCounts$goa = this.comboCounts[goal.combo]) != null ? _this$comboCounts$goa : 0;
          }
          if (goal.type === "score_target") {
            return this.score;
          }
          return Math.min.apply(Math, goal.suits.map(function (suit) {
            var _this14$suitComboCoun;
            return (_this14$suitComboCoun = _this14.suitComboCounts[suit]) != null ? _this14$suitComboCoun : 0;
          }));
        };
        _proto.getBossGoalTargetValue = function getBossGoalTargetValue(goal) {
          return goal.type === "suit_set" ? goal.eachTarget : goal.target;
        };
        _proto.getBossGoalLabel = function getBossGoalLabel(goal) {
          if (goal.type === "score_target") {
            return "分";
          }
          if (goal.type === "suit_set") {
            return "花色";
          }
          return this.getComboLabel(goal.combo);
        };
        _proto.getComboLabel = function getComboLabel(combo) {
          var labels = {
            hu: "胡",
            gang: "杠",
            peng: "碰",
            chi: "吃",
            bugang: "补杠"
          };
          return labels[combo];
        };
        _proto.clearHistoryAfterCombo = function clearHistoryAfterCombo() {
          this.history = [];
        };
        _proto.isTileBlocked = function isTileBlocked(tileId) {
          var _this15 = this;
          var tile = this.findTile(tileId);
          if (!tile || tile.location !== "board") {
            return false;
          }
          return tile.blockedBy.some(function (blockerId) {
            var _this15$findTile;
            return ((_this15$findTile = _this15.findTile(blockerId)) == null ? void 0 : _this15$findTile.location) === "board";
          });
        };
        _proto.findTile = function findTile(tileId) {
          return this.tiles.find(function (tile) {
            return tile.id === tileId;
          });
        };
        _proto.getTileLabel = function getTileLabel(tile) {
          return getRuntimeTileLabel(tile);
        };
        _proto.getBoardTileCounter = function getBoardTileCounter() {
          var _this16 = this;
          var suitOrder = ["wan", "tiao", "tong", "honor"];
          var suitTotals = new Map();
          var tileCounts = new Map();
          this.tiles.filter(function (tile) {
            return tile.location === "board";
          }).forEach(function (tile) {
            var _tileCounts$get, _suitTotals$get;
            var key = tile.suit + "-" + tile.rank;
            tileCounts.set(key, ((_tileCounts$get = tileCounts.get(key)) != null ? _tileCounts$get : 0) + 1);
            suitTotals.set(tile.suit, ((_suitTotals$get = suitTotals.get(tile.suit)) != null ? _suitTotals$get : 0) + 1);
          });
          return {
            total: this.tiles.filter(function (tile) {
              return tile.location === "board";
            }).length,
            suits: suitOrder.map(function (suit) {
              var _suitTotals$get2;
              var maxRank = suit === "honor" ? 7 : 9;
              return {
                suit: suit,
                label: suit === "honor" ? "字" : SUIT_LABELS[suit],
                total: (_suitTotals$get2 = suitTotals.get(suit)) != null ? _suitTotals$get2 : 0,
                tiles: Array.from({
                  length: maxRank
                }, function (_, index) {
                  var _tileCounts$get2;
                  var rank = index + 1;
                  return {
                    label: _this16.getTileLabel({
                      suit: suit,
                      rank: rank
                    }),
                    prefabKey: "tile." + suit + "." + rank,
                    count: (_tileCounts$get2 = tileCounts.get(suit + "-" + rank)) != null ? _tileCounts$get2 : 0
                  };
                })
              };
            })
          };
        };
        _proto.getPrefabKeyByTileKey = function getPrefabKeyByTileKey(tileKey) {
          var _tileKey$split = tileKey.split("-"),
            suit = _tileKey$split[0],
            rank = _tileKey$split[1];
          return "tile." + suit + "." + rank;
        };
        return HulebuRuntimeState;
      }());
      function assertValidHulebuRuntimeSnapshot(level, snapshot, runRewards, metaUpgrades) {
        if (runRewards === void 0) {
          runRewards = createHulebuRunRewardState();
        }
        if (metaUpgrades === void 0) {
          metaUpgrades = createHulebuMetaUpgradeState();
        }
        var limits = {
          slot: level.defaults.slotLimit,
          reserve: level.defaults.reserveLimit + runRewards.reserveBonus + metaUpgrades.reserveBonus,
          river: DEFAULT_RIVER_LIMIT + metaUpgrades.riverBonus
        };
        Object.entries(limits).forEach(function (_ref2) {
          var zone = _ref2[0],
            limit = _ref2[1];
          requireNonNegativeInteger(limit, "runtime " + zone + " limit");
        });
        validateRuntimeCoreSnapshot(level, snapshot, "runtime", limits);
        var history = snapshot.history;
        if (history === undefined) {
          return;
        }
        if (!Array.isArray(history) || history.length > MAX_HISTORY_LENGTH) {
          throw new Error("Runtime history must be an array within the retained limit.");
        }
        history.forEach(function (entry, index) {
          validateRuntimeCoreSnapshot(level, entry, "history[" + index + "]", limits);
        });
      }
      function normalizeHulebuRuntimeSnapshot(level, snapshot, runRewards, levelModifiers, metaUpgrades, runArchetype) {
        if (runRewards === void 0) {
          runRewards = createHulebuRunRewardState();
        }
        if (levelModifiers === void 0) {
          levelModifiers = createHulebuLevelModifierState();
        }
        if (metaUpgrades === void 0) {
          metaUpgrades = createHulebuMetaUpgradeState();
        }
        if (runArchetype === void 0) {
          runArchetype = createHulebuRunArchetypeState();
        }
        assertValidHulebuRuntimeSnapshot(level, snapshot, runRewards, metaUpgrades);
        return HulebuRuntimeState.fromSnapshot(level, snapshot, runRewards, levelModifiers, metaUpgrades, runArchetype).exportSnapshot();
      }
      function validateRuntimeCoreSnapshot(level, value, path, limits) {
        if (!value || typeof value !== "object") {
          throw new Error(path + " must be an object.");
        }
        var snapshot = value;
        if (!Array.isArray(snapshot.tiles)) {
          throw new Error(path + " tiles must be an array.");
        }
        requireNonNegativeInteger(snapshot.looseMountainDropIndex, path + " looseMountainDropIndex");
        var looseMountainDropIndex = snapshot.looseMountainDropIndex;
        if (looseMountainDropIndex > level.tiles.length) {
          throw new Error(path + " looseMountainDropIndex exceeds the configured tile count.");
        }
        var configuredTilesById = new Map(level.tiles.map(function (tile) {
          return [tile.id, tile];
        }));
        var expectedTileIds = new Set(configuredTilesById.keys());
        var initialBlockerIds = new Set(level.tiles.flatMap(function (tile) {
          return tile.blockedBy;
        }));
        var availableLoosePositions = new Map();
        for (var index = 0; index < looseMountainDropIndex; index += 1) {
          availableLoosePositions.set(getLooseMountainPositionKey(index), index);
        }
        var tilesById = new Map();
        var looseTileIds = new Set();
        var occupiedLoosePositions = new Set();
        for (var _iterator2 = _createForOfIteratorHelperLoose(snapshot.tiles.entries()), _step2; !(_step2 = _iterator2()).done;) {
          var _step2$value = _step2.value,
            _index = _step2$value[0],
            tileValue = _step2$value[1];
          if (!tileValue || typeof tileValue !== "object") {
            throw new Error(path + " tile " + _index + " must be an object.");
          }
          var tile = tileValue;
          if (typeof tile.id !== "string" || !expectedTileIds.has(tile.id)) {
            throw new Error(path + " tile " + _index + " has unknown id " + String(tile.id) + ".");
          }
          if (tilesById.has(tile.id)) {
            throw new Error(path + " has duplicate tile " + tile.id + ".");
          }
          var configuredTile = configuredTilesById.get(tile.id);
          if (!configuredTile || !isRuntimeTileLocation(tile.location) || !isRuntimeTileSuit(tile.suit)) {
            throw new Error(path + " tile " + tile.id + " has invalid fields.");
          }
          if (!Number.isInteger(tile.rank) || !isSuitRankInRange(tile.suit, tile.rank)) {
            throw new Error(path + " tile " + tile.id + " has invalid rank.");
          }
          if (!Number.isFinite(tile.x) || !Number.isFinite(tile.y) || !Number.isInteger(tile.layer) || tile.layer < 0 || !Array.isArray(tile.blockedBy)) {
            throw new Error(path + " tile " + tile.id + " has invalid fields.");
          }
          var blockerIds = new Set();
          for (var _iterator6 = _createForOfIteratorHelperLoose(tile.blockedBy), _step6; !(_step6 = _iterator6()).done;) {
            var blockerId = _step6.value;
            if (typeof blockerId !== "string" || !expectedTileIds.has(blockerId) || blockerId === tile.id) {
              throw new Error(path + " tile " + tile.id + " has invalid blocker " + String(blockerId) + ".");
            }
            if (blockerIds.has(blockerId)) {
              throw new Error(path + " tile " + tile.id + " has duplicate blocker " + blockerId + ".");
            }
            blockerIds.add(blockerId);
          }
          var keepsConfiguredGeometry = tile.x === configuredTile.x && tile.y === configuredTile.y && tile.layer === configuredTile.layer;
          if (!keepsConfiguredGeometry) {
            var loosePosition = availableLoosePositions.get(getRuntimePositionKey(tile.x, tile.y, tile.layer));
            if (loosePosition === undefined || occupiedLoosePositions.has(loosePosition) || !initialBlockerIds.has(tile.id) || tile.blockedBy.length > 0) {
              throw new Error(path + " tile " + tile.id + " has invalid loose-mountain geometry.");
            }
            occupiedLoosePositions.add(loosePosition);
            looseTileIds.add(tile.id);
          }
          tilesById.set(tile.id, tile);
        }
        if (tilesById.size !== expectedTileIds.size) {
          throw new Error(path + " tiles do not match the configured level.");
        }
        if (!countMapsEqual(countTileFaces(level.tiles), countTileFaces(Array.from(tilesById.values())))) {
          throw new Error(path + " tile face multiset does not match the configured level.");
        }
        if (looseTileIds.size !== looseMountainDropIndex) {
          throw new Error(path + " loose-mountain geometry does not match its drop index.");
        }
        for (var _iterator3 = _createForOfIteratorHelperLoose(tilesById.values()), _step3; !(_step3 = _iterator3()).done;) {
          var _tile = _step3.value;
          var configuredBlockers = looseTileIds.has(_tile.id) ? [] : configuredTilesById.get(_tile.id).blockedBy.filter(function (blockerId) {
            return !looseTileIds.has(blockerId);
          });
          if (!stringArraysEqual(_tile.blockedBy, configuredBlockers)) {
            throw new Error(path + " tile " + _tile.id + " has invalid blocker topology.");
          }
        }
        var zoneByTile = new Map();
        validateRuntimeZone(snapshot.slot, "slot", "slot", path, tilesById, zoneByTile);
        validateRuntimeZone(snapshot.reserve, "reserve", "reserve", path, tilesById, zoneByTile);
        validateRuntimeZone(snapshot.river, "river", "river", path, tilesById, zoneByTile);
        for (var _i2 = 0, _arr2 = Object.entries(limits); _i2 < _arr2.length; _i2++) {
          var _arr2$_i = _arr2[_i2],
            zone = _arr2$_i[0],
            limit = _arr2$_i[1];
          if (snapshot[zone].length > limit) {
            throw new Error(path + " " + zone + " exceeds its limit of " + limit + ".");
          }
        }
        for (var _iterator4 = _createForOfIteratorHelperLoose(tilesById.values()), _step4; !(_step4 = _iterator4()).done;) {
          var _tile2 = _step4.value;
          if ((_tile2.location === "slot" || _tile2.location === "reserve" || _tile2.location === "river") && zoneByTile.get(_tile2.id) !== _tile2.location) {
            throw new Error(path + " " + _tile2.location + " is missing tile " + _tile2.id + ".");
          }
        }
        if (!Array.isArray(snapshot.openMelds)) {
          throw new Error(path + " open melds must be an array.");
        }
        var meldTileIds = new Set();
        snapshot.openMelds.forEach(function (meldValue, index) {
          if (!meldValue || typeof meldValue !== "object") {
            throw new Error(path + " open meld " + index + " must be an object.");
          }
          var meld = meldValue;
          if (meld.type !== "peng" && meld.type !== "gang" && meld.type !== "bugang" || typeof meld.tileKey !== "string" || typeof meld.label !== "string" || !Array.isArray(meld.tileIds) || !Number.isInteger(meld.count) || meld.count !== meld.tileIds.length || meld.count !== (meld.type === "peng" ? 3 : 4)) {
            throw new Error(path + " open meld " + index + " has invalid fields.");
          }
          var meldTiles = [];
          for (var _iterator5 = _createForOfIteratorHelperLoose(meld.tileIds), _step5; !(_step5 = _iterator5()).done;) {
            var tileId = _step5.value;
            var tile = typeof tileId === "string" ? tilesById.get(tileId) : undefined;
            if (!tile || tile.location !== "removed" || meldTileIds.has(tileId)) {
              throw new Error(path + " open meld " + index + " has invalid tile " + String(tileId) + ".");
            }
            meldTileIds.add(tileId);
            meldTiles.push(tile);
          }
          var meldFaceKey = getRuntimeTileFaceKey(meldTiles[0]);
          if (meld.tileKey !== meldFaceKey || meldTiles.some(function (tile) {
            return getRuntimeTileFaceKey(tile) !== meldFaceKey;
          })) {
            throw new Error(path + " open meld " + index + " has inconsistent tile faces.");
          }
          if (meld.label !== getRuntimeTileLabel(meldTiles[0])) {
            throw new Error(path + " open meld " + index + " has an inconsistent label.");
          }
        });
        validateCountRecord(snapshot.comboCounts, BOSS_PROGRESS_COMBO_TYPES, path + " comboCounts");
        validateCountRecord(snapshot.suitComboCounts, BOSS_PROGRESS_SUITS, path + " suitComboCounts");
        requireNonNegativeInteger(snapshot.score, path + " score");
        requireNonNegativeInteger(snapshot.coins, path + " coins");
        validateRuntimeTools(snapshot.tools, path + " tools");
      }
      function validateRuntimeZone(value, zoneName, expectedLocation, path, tilesById, zoneByTile) {
        if (!Array.isArray(value)) {
          throw new Error(path + " " + zoneName + " must be an array.");
        }
        for (var _iterator7 = _createForOfIteratorHelperLoose(value), _step7; !(_step7 = _iterator7()).done;) {
          var tileId = _step7.value;
          var tile = typeof tileId === "string" ? tilesById.get(tileId) : undefined;
          if (!tile) {
            throw new Error(path + " " + zoneName + " references unknown tile " + String(tileId) + ".");
          }
          if (zoneByTile.has(tileId)) {
            throw new Error(path + " tile " + tileId + " appears in multiple zones.");
          }
          if (tile.location !== expectedLocation) {
            throw new Error(path + " " + zoneName + " tile " + tileId + " has location " + tile.location + ".");
          }
          zoneByTile.set(tileId, zoneName);
        }
      }
      function validateCountRecord(value, keys, path) {
        if (!value || typeof value !== "object") {
          throw new Error(path + " must be an object.");
        }
        for (var _iterator8 = _createForOfIteratorHelperLoose(keys), _step8; !(_step8 = _iterator8()).done;) {
          var key = _step8.value;
          requireNonNegativeInteger(value[key], path + "." + key);
        }
      }
      function validateRuntimeTools(value, path) {
        if (!value || typeof value !== "object") {
          throw new Error(path + " must be an object.");
        }
        var tools = value;
        for (var _iterator9 = _createForOfIteratorHelperLoose(["shuffle", "undo", "discard", "vision"]), _step9; !(_step9 = _iterator9()).done;) {
          var tool = _step9.value;
          requireNonNegativeInteger(tools[tool], path + "." + tool);
        }
      }
      function requireNonNegativeInteger(value, path) {
        if (!Number.isInteger(value) || value < 0) {
          throw new Error(path + " must be a non-negative integer.");
        }
      }
      function isRuntimeTileLocation(value) {
        return value === "board" || value === "slot" || value === "reserve" || value === "river" || value === "removed";
      }
      function isRuntimeTileSuit(value) {
        return value === "wan" || value === "tiao" || value === "tong" || value === "honor";
      }
      function isSuitRankInRange(suit, rank) {
        return rank >= 1 && rank <= (suit === "honor" ? 7 : 9);
      }
      function countTileFaces(tiles) {
        var counts = new Map();
        tiles.forEach(function (tile) {
          var _counts$get4;
          var key = getRuntimeTileFaceKey(tile);
          counts.set(key, ((_counts$get4 = counts.get(key)) != null ? _counts$get4 : 0) + 1);
        });
        return counts;
      }
      function countMapsEqual(left, right) {
        return left.size === right.size && Array.from(left.entries()).every(function (_ref3) {
          var key = _ref3[0],
            count = _ref3[1];
          return right.get(key) === count;
        });
      }
      function getRuntimeTileFaceKey(tile) {
        return tile.suit + "-" + tile.rank;
      }
      function getRuntimeTileLabel(tile) {
        var _HONOR_LABELS$tile$ra;
        return tile.suit === "honor" ? (_HONOR_LABELS$tile$ra = HONOR_LABELS[tile.rank]) != null ? _HONOR_LABELS$tile$ra : "\u5B57" + tile.rank : "" + tile.rank + SUIT_LABELS[tile.suit];
      }
      function getLooseMountainPositionKey(index) {
        var column = index % 4;
        var row = Math.floor(index / 4);
        return getRuntimePositionKey(LOOSE_TILE_START_X + column * LOOSE_TILE_GAP_X, LOOSE_TILE_START_Y + row * LOOSE_TILE_GAP_Y, 0);
      }
      function getRuntimePositionKey(x, y, layer) {
        return x + ":" + y + ":" + layer;
      }
      function stringArraysEqual(left, right) {
        return left.length === right.length && left.every(function (value, index) {
          return value === right[index];
        });
      }
      function createEmptyComboCounts() {
        return BOSS_PROGRESS_COMBO_TYPES.reduce(function (counts, combo) {
          counts[combo] = 0;
          return counts;
        }, {});
      }
      function createEmptySuitCounts() {
        return BOSS_PROGRESS_SUITS.reduce(function (counts, suit) {
          counts[suit] = 0;
          return counts;
        }, {});
      }
      function cloneRuntimeCoreSnapshot(snapshot) {
        return {
          tiles: snapshot.tiles.map(function (tile) {
            return _extends({}, tile, {
              blockedBy: [].concat(tile.blockedBy)
            });
          }),
          slot: [].concat(snapshot.slot),
          reserve: [].concat(snapshot.reserve),
          river: [].concat(snapshot.river),
          openMelds: snapshot.openMelds.map(function (meld) {
            return _extends({}, meld, {
              tileIds: [].concat(meld.tileIds)
            });
          }),
          comboCounts: _extends({}, snapshot.comboCounts),
          suitComboCounts: _extends({}, snapshot.suitComboCounts),
          looseMountainDropIndex: snapshot.looseMountainDropIndex,
          score: snapshot.score,
          coins: snapshot.coins,
          tools: _extends({}, snapshot.tools)
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuSampleSceneModel.ts", ['cc'], function (exports) {
  var cclegacy, view, screen, game;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
      view = module.view;
      screen = module.screen;
      game = module.game;
    }],
    execute: function () {
      exports({
        centerLayoutX: centerLayoutX,
        centerLayoutY: centerLayoutY,
        createHulebuSampleSceneModel: createHulebuSampleSceneModel,
        createHulebuSampleSceneModelForLayout: createHulebuSampleSceneModelForLayout,
        resolveHulebuRuntimeLayout: resolveHulebuRuntimeLayout,
        scaleLayoutValue: scaleLayoutValue
      });
      cclegacy._RF.push({}, "27acf9AcphBtYyZb0+vE9Mu", "HulebuSampleSceneModel", undefined);
      var SCREEN_WIDTH = 390;
      var SCREEN_HEIGHT = 844;
      var DEFAULT_LAYOUT = {
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT
      };
      var SAMPLE_SLOT_NAMES = ["Slot_0", "Slot_1", "Slot_2", "Slot_3", "Slot_4", "Slot_5", "Slot_6", "Slot_7"];
      function createHulebuSampleSceneModel() {
        return createHulebuSampleSceneModelForLayout(DEFAULT_LAYOUT);
      }
      function scaleLayoutValue(value, scale) {
        return Math.round(value * scale);
      }
      function centerLayoutX(x, layout) {
        return Math.round(x - layout.width / 2);
      }
      function centerLayoutY(y, layout) {
        return Math.round(y - layout.height / 2);
      }
      function resolveHulebuRuntimeLayout() {
        var _canvas$clientWidth, _canvas$clientHeight;
        var visibleSize = view.getVisibleSize();
        var windowSize = screen.windowSize;
        var canvas = game.canvas;
        var cssWidth = Math.max(320, (_canvas$clientWidth = canvas == null ? void 0 : canvas.clientWidth) != null ? _canvas$clientWidth : windowSize.width / screen.devicePixelRatio);
        var cssHeight = Math.max(568, (_canvas$clientHeight = canvas == null ? void 0 : canvas.clientHeight) != null ? _canvas$clientHeight : windowSize.height / screen.devicePixelRatio);
        // UI coordinates are authored against 390 x 844. SHOW_ALL may expand the
        // visible design area when the preview aspect ratio differs; that expansion
        // belongs to the backdrop and camera, not the foreground coordinate system.
        var fitScale = Math.min(cssWidth / 390, cssHeight / 844) || 1;
        var fullWidth = Math.round(cssWidth / fitScale);
        var fullHeight = Math.round(cssHeight / fitScale);
        var scale = Math.min(1, visibleSize.width / SCREEN_WIDTH, visibleSize.height / SCREEN_HEIGHT);
        var width = scaleLayoutValue(SCREEN_WIDTH, scale);
        var height = scaleLayoutValue(SCREEN_HEIGHT, scale);
        return {
          width: width,
          height: height,
          cssWidth: Math.round(cssWidth),
          cssHeight: Math.round(cssHeight),
          backdropWidth: Math.max(width, fullWidth, Math.round(visibleSize.width)),
          backdropHeight: Math.max(height, fullHeight, Math.round(visibleSize.height)),
          scale: scale
        };
      }
      function createHulebuSampleSceneModelForLayout(layout) {
        var _layout$scale;
        var layoutScale = Math.max(0.72, Math.min(1, (_layout$scale = layout.scale) != null ? _layout$scale : 1));
        var screenWidth = Math.max(320, Math.round(layout.width / layoutScale));
        var screenHeight = Math.max(568, Math.round(layout.height / layoutScale));
        var boardCenterX = scaleLayoutValue(screenWidth / 2, layoutScale);
        var boardCenterY = scaleLayoutValue(screenHeight * 0.58, layoutScale);
        var tileGapX = scaleLayoutValue(Math.max(40, Math.min(48, screenWidth * 0.12)), layoutScale);
        var tileGapY = scaleLayoutValue(Math.max(52, Math.min(66, screenHeight * 0.08)), layoutScale);
        return {
          boardNodes: [createBoardNode("sample-01", "1万", boardCenterX - tileGapX * 2, boardCenterY + tileGapY, 0, true, false, "starter", 1), createBoardNode("sample-02", "2万", boardCenterX - tileGapX, boardCenterY + tileGapY, 0, false, true, "starter", 2), createBoardNode("sample-03", "3万", boardCenterX, boardCenterY + tileGapY, 0, false, true, "starter", 2), createBoardNode("sample-04", "4筒", boardCenterX + tileGapX, boardCenterY + tileGapY, 0, true, false, "starter", 1), createBoardNode("sample-05", "5筒", boardCenterX + tileGapX * 2, boardCenterY + tileGapY, 0, true, false, "starter", 1), createBoardNode("sample-06", "6筒", boardCenterX - tileGapX * 2.5, boardCenterY, 0, false, true, "starter", 2), createBoardNode("sample-07", "东", boardCenterX - tileGapX * 1.5, boardCenterY, 100, true, false, "upper", 1), createBoardNode("sample-08", "南", boardCenterX - tileGapX * 0.5, boardCenterY, 100, true, false, "upper", 1), createBoardNode("sample-09", "西", boardCenterX + tileGapX * 0.5, boardCenterY, 100, false, true, "upper", 2), createBoardNode("sample-10", "中", boardCenterX + tileGapX * 1.5, boardCenterY, 100, true, false, "upper", 1), createBoardNode("sample-11", "发", boardCenterX + tileGapX * 2.5, boardCenterY, 100, true, false, "upper", 1), createBoardNode("sample-12", "白", boardCenterX - tileGapX * 1.5, boardCenterY - tileGapY, 200, true, false, "top", 1), createBoardNode("sample-13", "7条", boardCenterX - tileGapX * 0.5, boardCenterY - tileGapY, 200, true, false, "top", 1), createBoardNode("sample-14", "8条", boardCenterX + tileGapX * 0.5, boardCenterY - tileGapY, 200, true, false, "top", 1), createBoardNode("sample-15", "9条", boardCenterX + tileGapX * 1.5, boardCenterY - tileGapY, 200, true, false, "top", 1)],
          slotNodes: SAMPLE_SLOT_NAMES.map(function (name, index) {
            return {
              name: name,
              index: index,
              tileId: null,
              label: null,
              occupied: false,
              prefabKey: null
            };
          }),
          reserveNodes: [],
          openMeldNodes: [],
          riverNodes: Array.from({
            length: 3
          }, function (_, index) {
            return {
              name: "River_" + index,
              index: index,
              tileId: null,
              label: null,
              occupied: false,
              prefabKey: null
            };
          }),
          comboControls: [{
            name: "Combo_Hu",
            combo: "hu",
            interactable: false,
            badgeText: "0",
            candidateKey: null
          }, {
            name: "Combo_Gang",
            combo: "gang",
            interactable: false,
            badgeText: "0",
            candidateKey: null
          }, {
            name: "Combo_Peng",
            combo: "peng",
            interactable: false,
            badgeText: "0",
            candidateKey: null
          }, {
            name: "Combo_Chi",
            combo: "chi",
            interactable: false,
            badgeText: "0",
            candidateKey: null
          }, {
            name: "Combo_Bugang",
            combo: "bugang",
            interactable: false,
            badgeText: "0",
            candidateKey: null
          }],
          hud: {
            boardRemainingText: "余牌 15",
            slotStatusText: "可继续",
            scoreText: "分 0",
            coinsText: "铜钱 0",
            toolText: "洗 1 / 撤 1 / 打 1",
            tileCounter: {
              total: 15,
              suits: [{
                suit: "wan",
                label: "万",
                total: 5,
                tiles: Array.from({
                  length: 9
                }, function (_, index) {
                  return {
                    label: index + 1 + "\u4E07",
                    prefabKey: "tile.wan." + (index + 1),
                    count: index < 5 ? 1 : 0
                  };
                })
              }, {
                suit: "tiao",
                label: "条",
                total: 5,
                tiles: Array.from({
                  length: 9
                }, function (_, index) {
                  return {
                    label: index + 1 + "\u6761",
                    prefabKey: "tile.tiao." + (index + 1),
                    count: index < 5 ? 1 : 0
                  };
                })
              }, {
                suit: "tong",
                label: "筒",
                total: 5,
                tiles: Array.from({
                  length: 9
                }, function (_, index) {
                  return {
                    label: index + 1 + "\u7B52",
                    prefabKey: "tile.tong." + (index + 1),
                    count: index < 5 ? 1 : 0
                  };
                })
              }, {
                suit: "honor",
                label: "字",
                total: 0,
                tiles: Array.from({
                  length: 7
                }, function (_, index) {
                  return {
                    label: "\u5B57" + (index + 1),
                    prefabKey: "tile.honor." + (index + 1),
                    count: 0
                  };
                })
              }]
            }
          }
        };
      }
      function createBoardNode(tileId, label, x, y, zIndex, interactable, dimmed, sourcePackage, stackDepth) {
        return {
          name: "Tile_" + tileId,
          tileId: tileId,
          label: label,
          position: {
            x: x,
            y: y
          },
          zIndex: zIndex,
          interactable: interactable,
          dimmed: dimmed,
          prefabKey: "sample." + label,
          sourcePackage: sourcePackage,
          stackDepth: stackDepth
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuSceneModel.ts", ['cc'], function () {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "83a79GxAMJHA41NidBDxCkA", "HulebuSceneModel", undefined);
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuSpriteSafety.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports('safeApplySpriteFrame', safeApplySpriteFrame);
      cclegacy._RF.push({}, "3cca84q1G9DVJoZ4Eyd9PNd", "HulebuSpriteSafety", undefined);
      function safeApplySpriteFrame(node, sprite, spriteFrame) {
        if (!node.isValid || !sprite.isValid) {
          return false;
        }
        sprite.spriteFrame = spriteFrame;
        return true;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuTileSpriteCatalog.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './HulebuV3UiCatalog.ts'], function (exports) {
  var _extends, cclegacy, resources, SpriteFrame, getHulebuV3TileSpritePath;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
      resources = module.resources;
      SpriteFrame = module.SpriteFrame;
    }, function (module) {
      getHulebuV3TileSpritePath = module.getHulebuV3TileSpritePath;
    }],
    execute: function () {
      exports('getHulebuTileSpriteFramePath', getHulebuTileSpriteFramePath);
      cclegacy._RF.push({}, "e984awcSLxL3oVbjQYNAVsq", "HulebuTileSpriteCatalog", undefined);
      var HULEBU_TILE_SPRITE_FRAME_PATHS = exports('HULEBU_TILE_SPRITE_FRAME_PATHS', _extends({
        "tile.back": getHulebuV3TileSpritePath("tile-back")
      }, Object.fromEntries(Array.from({
        length: 9
      }, function (_, index) {
        return ["tile.tiao." + (index + 1), getHulebuV3TileSpritePath("tiao-" + String(index + 1).padStart(2, "0"))];
      })), Object.fromEntries(Array.from({
        length: 9
      }, function (_, index) {
        return ["tile.tong." + (index + 1), getHulebuV3TileSpritePath("tong-" + String(index + 1).padStart(2, "0"))];
      })), Object.fromEntries(Array.from({
        length: 9
      }, function (_, index) {
        return ["tile.wan." + (index + 1), getHulebuV3TileSpritePath("wan-" + String(index + 1).padStart(2, "0"))];
      })), {
        "tile.honor.1": getHulebuV3TileSpritePath("honor-east"),
        "tile.honor.2": getHulebuV3TileSpritePath("honor-south"),
        "tile.honor.3": getHulebuV3TileSpritePath("honor-west"),
        "tile.honor.4": getHulebuV3TileSpritePath("honor-north"),
        "tile.honor.5": getHulebuV3TileSpritePath("honor-red"),
        "tile.honor.6": getHulebuV3TileSpritePath("honor-green"),
        "tile.honor.7": getHulebuV3TileSpritePath("honor-white")
      }));
      var HULEBU_LEGACY_TILE_SPRITE_FRAME_PATHS = {
        "tile.tiao.1": "ui/v6/tiles/mahjong/bamboo/tile_bamboo_01/spriteFrame",
        "tile.tiao.2": "ui/v6/tiles/mahjong/bamboo/tile_bamboo_02/spriteFrame",
        "tile.tiao.3": "ui/v6/tiles/mahjong/bamboo/tile_bamboo_03/spriteFrame",
        "tile.tiao.4": "ui/v6/tiles/mahjong/bamboo/tile_bamboo_04/spriteFrame",
        "tile.tiao.5": "ui/v6/tiles/mahjong/bamboo/tile_bamboo_05/spriteFrame",
        "tile.tiao.6": "ui/v6/tiles/mahjong/bamboo/tile_bamboo_06/spriteFrame",
        "tile.tiao.7": "ui/v6/tiles/mahjong/bamboo/tile_bamboo_07/spriteFrame",
        "tile.tiao.8": "ui/formal-v1/tiles/mahjong/bamboo-08/spriteFrame",
        "tile.tiao.9": "ui/v6/tiles/mahjong/bamboo/tile_bamboo_09/spriteFrame",
        "tile.tong.1": "ui/v6/tiles/mahjong/dot/tile_dot_01/spriteFrame",
        "tile.tong.2": "ui/v6/tiles/mahjong/dot/tile_dot_02/spriteFrame",
        "tile.tong.3": "ui/v6/tiles/mahjong/dot/tile_dot_03/spriteFrame",
        "tile.tong.4": "ui/v6/tiles/mahjong/dot/tile_dot_04/spriteFrame",
        "tile.tong.5": "ui/v6/tiles/mahjong/dot/tile_dot_05/spriteFrame",
        "tile.tong.6": "ui/v6/tiles/mahjong/dot/tile_dot_06/spriteFrame",
        "tile.tong.7": "ui/v6/tiles/mahjong/dot/tile_dot_07/spriteFrame",
        "tile.tong.8": "ui/v6/tiles/mahjong/dot/tile_dot_08/spriteFrame",
        "tile.tong.9": "ui/v6/tiles/mahjong/dot/tile_dot_09/spriteFrame",
        "tile.wan.1": "ui/v6/tiles/mahjong/wan/tile_wan_01/spriteFrame",
        "tile.wan.2": "ui/v6/tiles/mahjong/wan/tile_wan_02/spriteFrame",
        "tile.wan.3": "ui/v6/tiles/mahjong/wan/tile_wan_03/spriteFrame",
        "tile.wan.4": "ui/v6/tiles/mahjong/wan/tile_wan_04/spriteFrame",
        "tile.wan.5": "ui/v6/tiles/mahjong/wan/tile_wan_05/spriteFrame",
        "tile.wan.6": "ui/v6/tiles/mahjong/wan/tile_wan_06/spriteFrame",
        "tile.wan.7": "ui/v6/tiles/mahjong/wan/tile_wan_07/spriteFrame",
        "tile.wan.8": "ui/v6/tiles/mahjong/wan/tile_wan_08/spriteFrame",
        "tile.wan.9": "ui/v6/tiles/mahjong/wan/tile_wan_09/spriteFrame",
        "tile.honor.1": "ui/v6/tiles/mahjong/honor/tile_honor_east/spriteFrame",
        "tile.honor.2": "ui/v6/tiles/mahjong/honor/tile_honor_south/spriteFrame",
        "tile.honor.3": "ui/v6/tiles/mahjong/honor/tile_honor_west/spriteFrame",
        "tile.honor.4": "ui/v6/tiles/mahjong/honor/tile_honor_north/spriteFrame",
        "tile.honor.5": "ui/v6/tiles/mahjong/honor/tile_honor_red/spriteFrame",
        "tile.honor.6": "ui/v6/tiles/mahjong/honor/tile_honor_green/spriteFrame",
        "tile.honor.7": "ui/v6/tiles/mahjong/honor/tile_honor_whiteboard/spriteFrame"
      };
      function getHulebuTileSpriteFramePath(tileKey) {
        var _HULEBU_TILE_SPRITE_F;
        if (!tileKey) {
          return null;
        }
        return (_HULEBU_TILE_SPRITE_F = HULEBU_TILE_SPRITE_FRAME_PATHS[tileKey]) != null ? _HULEBU_TILE_SPRITE_F : null;
      }
      var HulebuTileSpriteCatalog = exports('HulebuTileSpriteCatalog', /*#__PURE__*/function () {
        function HulebuTileSpriteCatalog() {
          this.loadedFrames = new Map();
          this.pendingCallbacks = new Map();
        }
        var _proto = HulebuTileSpriteCatalog.prototype;
        _proto.loadTileSpriteFrame = function loadTileSpriteFrame(tileKey, callback) {
          var _this = this;
          var path = getHulebuTileSpriteFramePath(tileKey);
          if (!tileKey || !path) {
            callback(null);
            return;
          }
          if (this.loadedFrames.has(tileKey)) {
            var _this$loadedFrames$ge;
            callback((_this$loadedFrames$ge = this.loadedFrames.get(tileKey)) != null ? _this$loadedFrames$ge : null);
            return;
          }
          var pending = this.pendingCallbacks.get(tileKey);
          if (pending) {
            pending.push(callback);
            return;
          }
          this.pendingCallbacks.set(tileKey, [callback]);
          resources.load(path, SpriteFrame, function (error, spriteFrame) {
            if (!error && spriteFrame) {
              _this.resolveTileLoad(tileKey, spriteFrame);
              return;
            }
            var legacyPath = HULEBU_LEGACY_TILE_SPRITE_FRAME_PATHS[tileKey];
            if (!legacyPath) {
              _this.resolveTileLoad(tileKey, null);
              return;
            }
            resources.load(legacyPath, SpriteFrame, function (legacyError, legacySpriteFrame) {
              _this.resolveTileLoad(tileKey, legacyError ? null : legacySpriteFrame != null ? legacySpriteFrame : null);
            });
          });
        };
        _proto.resolveTileLoad = function resolveTileLoad(tileKey, spriteFrame) {
          var _this$pendingCallback;
          this.loadedFrames.set(tileKey, spriteFrame);
          var callbacks = (_this$pendingCallback = this.pendingCallbacks.get(tileKey)) != null ? _this$pendingCallback : [];
          this.pendingCallbacks["delete"](tileKey);
          callbacks.forEach(function (pendingCallback) {
            return pendingCallback(spriteFrame);
          });
        };
        return HulebuTileSpriteCatalog;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HulebuV3UiCatalog.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports('getHulebuV3TileSpritePath', getHulebuV3TileSpritePath);
      cclegacy._RF.push({}, "1465cDSVHtBor41JASug/VW", "HulebuV3UiCatalog", undefined);
      var HULEBU_V3_UI_VERSION = exports('HULEBU_V3_UI_VERSION', "hulebu-component-pack-v3");
      var base = "ui/hulebu";
      var sprite = function sprite(path) {
        return base + "/" + path + "/spriteFrame";
      };
      var HULEBU_V3_UI_SPRITES = exports('HULEBU_V3_UI_SPRITES', {
        t291: {
          loginWechat: sprite("t291/login-wechat-normal"),
          loginGuest: sprite("t291/login-guest-normal"),
          loginStatus: sprite("t291/login-status-panel"),
          wechatIcon: sprite("t291/icon-wechat"),
          cloudSyncIcon: sprite("t291/icon-cloud-sync"),
          loginErrorIcon: sprite("t291/icon-login-error"),
          loadingSpinner: sprite("t291/loading-spinner-sheet"),
          mascotPedestal: sprite("t291/mascot-login-pedestal"),
          bubbleLeft: sprite("t291/speech-bubble-left"),
          bubbleRight: sprite("t291/speech-bubble-right"),
          bubbleTop: sprite("t291/speech-bubble-top"),
          bubbleWarning: sprite("t291/speech-bubble-warning"),
          bubbleSuccess: sprite("t291/speech-bubble-success"),
          lobbyMainline: sprite("t291/lobby-entry-mainline"),
          lobbyModes: sprite("t291/lobby-entry-modes"),
          lobbyCollection: sprite("t291/lobby-entry-collection"),
          lobbyGrowth: sprite("t291/lobby-entry-growth"),
          modeCollection: sprite("t291/mode-collection"),
          lobbyContinue: sprite("t291/lobby-continue-panel"),
          nodeCurrent: sprite("t291/node-current"),
          nodeLocked: sprite("t291/node-locked"),
          starEmpty: sprite("t291/star-empty"),
          starFilled: sprite("t291/star-filled"),
          chapterSwitch: sprite("t291/chapter-switch-frame"),
          resultVictory: sprite("t291/result-title-victory"),
          resultFailure: sprite("t291/result-title-failure"),
          resultSuggestion: sprite("t291/result-suggestion-panel"),
          resultUnlock: sprite("t291/result-unlock-ribbon"),
          rewardTitle: sprite("t291/reward-title-panel"),
          eventTitle: sprite("t291/event-title-panel"),
          states: {
            loginWechatPressed: sprite("t291/states/login-wechat-pressed"),
            loginWechatDisabled: sprite("t291/states/login-wechat-disabled"),
            loginGuestPressed: sprite("t291/states/login-guest-pressed"),
            actionChiPressed: sprite("t291/states/action-chi-pressed"),
            actionChiDisabled: sprite("t291/states/action-chi-disabled"),
            actionPengPressed: sprite("t291/states/action-peng-pressed"),
            actionPengDisabled: sprite("t291/states/action-peng-disabled"),
            actionGangPressed: sprite("t291/states/action-gang-pressed"),
            actionGangDisabled: sprite("t291/states/action-gang-disabled"),
            actionBugangPressed: sprite("t291/states/action-bugang-pressed"),
            actionBugangDisabled: sprite("t291/states/action-bugang-disabled"),
            actionHuPressed: sprite("t291/states/action-hu-pressed"),
            actionHuDisabled: sprite("t291/states/action-hu-disabled"),
            toolShuffleDisabled: sprite("t291/states/tool-shuffle-disabled"),
            toolUndoDisabled: sprite("t291/states/tool-undo-disabled"),
            toolVisionDisabled: sprite("t291/states/tool-vision-disabled"),
            toolDiscardDisabled: sprite("t291/states/tool-discard-disabled")
          }
        },
        jadeTable: {
          background: sprite("t291-jade-table/background"),
          primaryButton: sprite("t291-jade-table/button-primary"),
          secondaryButton: sprite("t291-jade-table/button-secondary"),
          cardPanel: sprite("t291-jade-table/card-panel"),
          currencyPlaque: sprite("t291-jade-table/currency-plaque"),
          bottomNav: sprite("t291-jade-table/bottom-nav")
        },
        backgrounds: {
          titleLobby: sprite("backgrounds/title-lobby"),
          map: sprite("backgrounds/map"),
          gameplay: sprite("backgrounds/gameplay"),
          result: sprite("backgrounds/result"),
          loading: sprite("backgrounds/loading")
        },
        actions: {
          chi: sprite("component-pack-v3/actions/action-chi"),
          peng: sprite("component-pack-v3/actions/action-peng"),
          gang: sprite("component-pack-v3/actions/action-gang"),
          bugang: sprite("component-pack-v3/actions/action-bugang"),
          hu: sprite("component-pack-v3/actions/action-hu")
        },
        buttons: {
          confirm: sprite("component-pack-v3/buttons/btn-confirm"),
          cancel: sprite("component-pack-v3/buttons/btn-cancel"),
          close: sprite("component-pack-v3/buttons/btn-close"),
          back: sprite("component-pack-v3/buttons/btn-back")
        },
        hud: {
          level: sprite("component-pack-v3/hud/hud-level"),
          score: sprite("component-pack-v3/hud/hud-score"),
          remaining: sprite("component-pack-v3/hud/hud-remaining"),
          boss: sprite("component-pack-v3/hud/hud-boss"),
          bossHealth: sprite("component-pack-v3/hud/boss-health-bar"),
          counterPanel: sprite("component-pack-v3/hud/counter-panel"),
          counterToggle: sprite("component-pack-v3/hud/counter-toggle"),
          currency: sprite("component-pack-v3/hud/currency-plaque"),
          starProgress: sprite("component-pack-v3/hud/star-progress")
        },
        panels: {
          comboChoice: sprite("component-pack-v3/panels/combo-choice-panel"),
          discardRescue: sprite("component-pack-v3/panels/discard-rescue-panel"),
          pause: sprite("component-pack-v3/panels/pause-panel"),
          settings: sprite("component-pack-v3/panels/settings-panel"),
          resultStats: sprite("component-pack-v3/panels/result-stats-panel"),
          bottomNav: sprite("component-pack-v3/panels/bottom-nav-frame")
        },
        cards: {
          archetype: sprite("component-pack-v3/cards/archetype-card"),
          event: sprite("component-pack-v3/cards/event-card"),
          reward: sprite("component-pack-v3/cards/reward-card"),
          upgrade: sprite("component-pack-v3/cards/upgrade-card"),
          mode: sprite("component-pack-v3/cards/mode-card")
        },
        map: {
          chapterPlaque: sprite("component-pack-v3/map/chapter-plaque"),
          levelNode: sprite("component-pack-v3/map/level-node"),
          normal: sprite("component-pack-v3/map/node-normal"),
          event: sprite("component-pack-v3/map/node-event"),
          reward: sprite("component-pack-v3/map/node-reward"),
          boss: sprite("component-pack-v3/map/node-boss"),
          pathSegment: sprite("component-pack-v3/map/path-segment")
        },
        modes: {
          mainline: sprite("component-pack-v3/modes/mode-mainline"),
          endless: sprite("component-pack-v3/modes/mode-endless"),
          daily: sprite("component-pack-v3/modes/mode-daily"),
          advanced: sprite("component-pack-v3/modes/mode-advanced")
        },
        icons: {
          coin: sprite("component-pack-v3/icons/icon-coin"),
          star: sprite("component-pack-v3/icons/icon-star"),
          amulet: sprite("component-pack-v3/icons/icon-amulet")
        },
        playfield: {
          handSlot: sprite("component-pack-v3/playfield/hand-slot"),
          meldPool: sprite("component-pack-v3/playfield/meld-pool-panel"),
          looseDropZone: sprite("component-pack-v3/playfield/loose-drop-zone")
        },
        tools: {
          shuffle: sprite("component-pack-v3/tools/tool-shuffle"),
          undo: sprite("component-pack-v3/tools/tool-undo"),
          vision: sprite("component-pack-v3/tools/tool-vision"),
          discard: sprite("component-pack-v3/tools/tool-discard")
        },
        mascot: {
          idle: sprite("component-pack-v3/mascot/mascot-idle"),
          happy: sprite("component-pack-v3/mascot/mascot-happy"),
          think: sprite("component-pack-v3/mascot/mascot-think"),
          failed: sprite("component-pack-v3/mascot/mascot-failed"),
          guide: sprite("component-pack-v3/mascot/mascot-guide"),
          avatarFrame: sprite("component-pack-v3/mascot/avatar-frame")
        },
        misc: {
          titleBrand: sprite("component-pack-v3/misc/title-brand"),
          toast: sprite("component-pack-v3/misc/toast-banner"),
          rewardTag: sprite("component-pack-v3/misc/tag-reward"),
          riskTag: sprite("component-pack-v3/misc/tag-risk"),
          victorySeal: sprite("component-pack-v3/misc/victory-seal"),
          failureSeal: sprite("component-pack-v3/misc/failure-seal"),
          tutorialFrame: sprite("component-pack-v3/misc/tutorial-highlight-frame")
        }
      });
      function getHulebuV3TileSpritePath(fileName) {
        return sprite("tiles-v3/" + fileName);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/main", ['./BoardLayerBinder.ts', './ComboBarBinder.ts', './GameSceneController.ts', './HudBinder.ts', './HulebuMascotGuide.ts', './MeldRiverLayerBinder.ts', './SlotLayerBinder.ts', './GameCoordinator.ts', './HulebuAuthAdapter.ts', './HulebuFormalUiCatalog.ts', './HulebuMetaFlowUiCatalog.ts', './HulebuTileSpriteCatalog.ts', './HulebuV3UiCatalog.ts', './HulebuConfiguredSceneModel.ts', './HulebuPortraitLayout.ts', './HulebuSampleSceneModel.ts', './HulebuLevelConfig.ts', './HulebuMountainGenerator.ts', './ContentRepository.ts', './HulebuSceneModel.ts', './GameContracts.ts', './GameSession.ts', './RunStateMachine.ts', './SaveService.ts', './HulebuRuntimeState.ts', './HulebuSpriteSafety.ts'], function () {
  return {
    setters: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
    execute: function () {}
  };
});

System.register("chunks:///_virtual/MeldRiverLayerBinder.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './HulebuSampleSceneModel.ts', './HulebuTileSpriteCatalog.ts', './HulebuSpriteSafety.ts', './HulebuPortraitLayout.ts', './HulebuV3UiCatalog.ts'], function (exports) {
  var _applyDecoratedDescriptor, _inheritsLoose, _initializerDefineProperty, _assertThisInitialized, cclegacy, _decorator, Color, Node, Label, Vec3, UITransform, Graphics, Button, BlockInputEvents, Sprite, resources, SpriteFrame, Component, resolveHulebuRuntimeLayout, scaleLayoutValue, centerLayoutX, centerLayoutY, HulebuTileSpriteCatalog, safeApplySpriteFrame, resolveHulebuPortraitZones, HULEBU_V3_UI_SPRITES;
  return {
    setters: [function (module) {
      _applyDecoratedDescriptor = module.applyDecoratedDescriptor;
      _inheritsLoose = module.inheritsLoose;
      _initializerDefineProperty = module.initializerDefineProperty;
      _assertThisInitialized = module.assertThisInitialized;
    }, function (module) {
      cclegacy = module.cclegacy;
      _decorator = module._decorator;
      Color = module.Color;
      Node = module.Node;
      Label = module.Label;
      Vec3 = module.Vec3;
      UITransform = module.UITransform;
      Graphics = module.Graphics;
      Button = module.Button;
      BlockInputEvents = module.BlockInputEvents;
      Sprite = module.Sprite;
      resources = module.resources;
      SpriteFrame = module.SpriteFrame;
      Component = module.Component;
    }, function (module) {
      resolveHulebuRuntimeLayout = module.resolveHulebuRuntimeLayout;
      scaleLayoutValue = module.scaleLayoutValue;
      centerLayoutX = module.centerLayoutX;
      centerLayoutY = module.centerLayoutY;
    }, function (module) {
      HulebuTileSpriteCatalog = module.HulebuTileSpriteCatalog;
    }, function (module) {
      safeApplySpriteFrame = module.safeApplySpriteFrame;
    }, function (module) {
      resolveHulebuPortraitZones = module.resolveHulebuPortraitZones;
    }, function (module) {
      HULEBU_V3_UI_SPRITES = module.HULEBU_V3_UI_SPRITES;
    }],
    execute: function () {
      var _dec, _dec2, _dec3, _class, _class2, _descriptor, _descriptor2;
      cclegacy._RF.push({}, "f4e47ECEAlIe6mQq1EhQCyi", "MeldRiverLayerBinder", undefined);
      var ccclass = _decorator.ccclass,
        property = _decorator.property;
      var MELD_WIDTH = 82;
      var MELD_HEIGHT = 56;
      var GAP = 7;
      var MELD_TILE_WIDTH = 19;
      var MELD_TILE_HEIGHT = 27;
      var MELD_ENTRY_WIDTH = 122;
      var MELD_ENTRY_HEIGHT = 36;
      var PANEL_FILL = new Color(248, 238, 220, 242);
      var PANEL_STROKE = new Color(188, 146, 86, 235);
      var PANEL_EMPTY_FILL = new Color(110, 88, 66, 165);
      var DISCARD_SELECTION_STROKE = new Color(241, 181, 55, 255);
      var BADGE_FILL = new Color(43, 117, 89, 240);
      var BADGE_TEXT = new Color(255, 248, 236, 255);
      var LABEL_TEXT = new Color(56, 42, 30, 255);
      var MeldRiverLayerBinder = exports('MeldRiverLayerBinder', (_dec = ccclass("MeldRiverLayerBinder"), _dec2 = property([Node]), _dec3 = property([Node]), _dec(_class = (_class2 = /*#__PURE__*/function (_Component) {
        _inheritsLoose(MeldRiverLayerBinder, _Component);
        function MeldRiverLayerBinder() {
          var _this;
          for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
            args[_key] = arguments[_key];
          }
          _this = _Component.call.apply(_Component, [this].concat(args)) || this;
          _initializerDefineProperty(_this, "meldNodes", _descriptor, _assertThisInitialized(_this));
          _initializerDefineProperty(_this, "riverNodes", _descriptor2, _assertThisInitialized(_this));
          _this.tileSpriteCatalog = new HulebuTileSpriteCatalog();
          _this.pendingSpriteKeys = new WeakMap();
          _this.meldPoolExpanded = false;
          _this.openMeldCount = 0;
          _this.discardSelectionActive = false;
          _this.toggleOpenMeldPool = function () {
            var _this$node$getChildBy;
            _this.meldPoolExpanded = !_this.meldPoolExpanded;
            var entryLabel = (_this$node$getChildBy = _this.node.getChildByName("OpenMeldPoolEntry")) == null ? void 0 : _this$node$getChildBy.getComponentInChildren(Label);
            if (entryLabel) {
              entryLabel.string = "\u5DF2\u78B0\u724C\u6C60 " + _this.openMeldCount + "  " + (_this.meldPoolExpanded ? "收起" : "展开");
            }
            var panel = _this.node.getChildByName("OpenMeldPoolBackdrop");
            if (panel) {
              panel.active = _this.meldPoolExpanded;
            }
            _this.meldNodes.forEach(function (node, index) {
              node.active = _this.meldPoolExpanded && index < _this.openMeldCount;
            });
          };
          return _this;
        }
        var _proto = MeldRiverLayerBinder.prototype;
        _proto.setDiscardSelectionActive = function setDiscardSelectionActive(active) {
          this.discardSelectionActive = active;
        };
        _proto.applyMeldRiverNodes = function applyMeldRiverNodes(openMelds, riverNodes) {
          var layout = resolveHulebuRuntimeLayout();
          this.applyOpenMelds(openMelds, layout);
          this.applyRiver(riverNodes, layout);
        };
        _proto.applyOpenMelds = function applyOpenMelds(openMelds, layout) {
          var _this2 = this;
          var y = resolveHulebuPortraitZones(layout).meldY;
          var visibleMelds = openMelds.slice(0, 4);
          this.openMeldCount = visibleMelds.length;
          var totalWidth = visibleMelds.length * MELD_WIDTH + Math.max(0, visibleMelds.length - 1) * GAP;
          var poolWidth = Math.max(150, Math.min(366, totalWidth + 20));
          var poolX = scaleLayoutValue(8 + poolWidth / 2, layout.scale);
          var poolY = y + scaleLayoutValue(65, layout.scale);
          this.drawOpenMeldEntry(y, visibleMelds.length, layout);
          this.drawOpenMeldPool(poolX, poolY, poolWidth, visibleMelds.length, layout);
          var startX = scaleLayoutValue(8 + (poolWidth - totalWidth) / 2 + MELD_WIDTH / 2, layout.scale);
          this.meldNodes.forEach(function (node) {
            node.active = false;
          });
          visibleMelds.forEach(function (meld, index) {
            var _this2$meldNodes$inde;
            var node = (_this2$meldNodes$inde = _this2.meldNodes[index]) != null ? _this2$meldNodes$inde : _this2.ensureNode("OpenMeld", index, MELD_WIDTH, MELD_HEIGHT, layout.scale);
            _this2.meldNodes[index] = node;
            node.name = meld.name;
            node.active = _this2.meldPoolExpanded;
            node.setPosition(new Vec3(centerLayoutX(startX + index * scaleLayoutValue(MELD_WIDTH + GAP, layout.scale), layout), centerLayoutY(poolY - scaleLayoutValue(8, layout.scale), layout), 0));
            _this2.drawMeld(node, meld, layout.scale);
          });
        };
        _proto.drawOpenMeldEntry = function drawOpenMeldEntry(y, meldCount, layout) {
          var _this$node$getChildBy2, _entry$getComponent, _entry$getComponent2, _label$node$getCompon, _entry$getComponent3;
          var entry = (_this$node$getChildBy2 = this.node.getChildByName("OpenMeldPoolEntry")) != null ? _this$node$getChildBy2 : new Node("OpenMeldPoolEntry");
          entry.layer = this.node.layer;
          if (!entry.parent) {
            this.node.addChild(entry);
          }
          entry.active = true;
          entry.setPosition(new Vec3(centerLayoutX(scaleLayoutValue(69, layout.scale), layout), centerLayoutY(y, layout), 1));
          var transform = (_entry$getComponent = entry.getComponent(UITransform)) != null ? _entry$getComponent : entry.addComponent(UITransform);
          transform.setContentSize(scaleLayoutValue(MELD_ENTRY_WIDTH, layout.scale), scaleLayoutValue(MELD_ENTRY_HEIGHT, layout.scale));
          var graphics = (_entry$getComponent2 = entry.getComponent(Graphics)) != null ? _entry$getComponent2 : entry.addComponent(Graphics);
          graphics.clear();
          graphics.fillColor = new Color(7, 64, 50, 242);
          graphics.strokeColor = PANEL_STROKE;
          graphics.lineWidth = scaleLayoutValue(2, layout.scale);
          graphics.roundRect(-transform.width / 2, -transform.height / 2, transform.width, transform.height, scaleLayoutValue(8, layout.scale));
          graphics.fill();
          graphics.stroke();
          var label = this.ensureLabel(entry, "Label");
          label.string = "\u5DF2\u78B0\u724C\u6C60 " + meldCount + "  " + (this.meldPoolExpanded ? "收起" : "展开");
          label.fontSize = scaleLayoutValue(11, layout.scale);
          label.lineHeight = scaleLayoutValue(14, layout.scale);
          label.color = new Color(250, 226, 171, 255);
          (_label$node$getCompon = label.node.getComponent(UITransform)) == null || _label$node$getCompon.setContentSize(transform.width, transform.height);
          (_entry$getComponent3 = entry.getComponent(Button)) != null ? _entry$getComponent3 : entry.addComponent(Button);
          entry.off(Button.EventType.CLICK, this.toggleOpenMeldPool, this);
          entry.on(Button.EventType.CLICK, this.toggleOpenMeldPool, this);
        };
        _proto.drawOpenMeldPool = function drawOpenMeldPool(x, y, width, meldCount, layout) {
          var _this$node$getChildBy3, _panel$getComponent, _panel$getComponent2, _panel$getComponent3, _title$node$getCompon;
          var panel = (_this$node$getChildBy3 = this.node.getChildByName("OpenMeldPoolBackdrop")) != null ? _this$node$getChildBy3 : new Node("OpenMeldPoolBackdrop");
          panel.layer = this.node.layer;
          if (!panel.parent) {
            this.node.addChild(panel);
          }
          panel.active = this.meldPoolExpanded;
          panel.setPosition(new Vec3(centerLayoutX(x, layout), centerLayoutY(y, layout), -1));
          panel.setSiblingIndex(0);
          var transform = (_panel$getComponent = panel.getComponent(UITransform)) != null ? _panel$getComponent : panel.addComponent(UITransform);
          transform.setContentSize(scaleLayoutValue(width, layout.scale), scaleLayoutValue(82, layout.scale));
          var graphics = (_panel$getComponent2 = panel.getComponent(Graphics)) != null ? _panel$getComponent2 : panel.addComponent(Graphics);
          (_panel$getComponent3 = panel.getComponent(BlockInputEvents)) != null ? _panel$getComponent3 : panel.addComponent(BlockInputEvents);
          graphics.clear();
          graphics.fillColor = new Color(7, 64, 50, 224);
          graphics.strokeColor = PANEL_STROKE;
          graphics.lineWidth = scaleLayoutValue(2, layout.scale);
          graphics.roundRect(-transform.width / 2, -transform.height / 2, transform.width, transform.height, scaleLayoutValue(8, layout.scale));
          graphics.fill();
          graphics.stroke();
          this.applyMeldPoolSprite(panel, transform.width, transform.height);
          var title = this.ensureLabel(panel, "Title");
          title.string = meldCount > 0 ? "已碰牌池" : "已碰牌池 · 暂无";
          title.fontSize = scaleLayoutValue(11, layout.scale);
          title.lineHeight = scaleLayoutValue(14, layout.scale);
          title.color = new Color(250, 226, 171, 255);
          title.node.setPosition(new Vec3(0, scaleLayoutValue(31, layout.scale), 2));
          (_title$node$getCompon = title.node.getComponent(UITransform)) == null || _title$node$getCompon.setContentSize(transform.width, scaleLayoutValue(18, layout.scale));
        };
        _proto.applyMeldPoolSprite = function applyMeldPoolSprite(panel, width, height) {
          var _artNode$getComponent, _artNode$getComponent2;
          var artNode = panel.getChildByName("MeldPoolArt");
          if (!artNode) {
            artNode = new Node("MeldPoolArt");
            artNode.layer = panel.layer;
            panel.addChild(artNode);
          }
          var transform = (_artNode$getComponent = artNode.getComponent(UITransform)) != null ? _artNode$getComponent : artNode.addComponent(UITransform);
          transform.setContentSize(width, height);
          artNode.setPosition(new Vec3(0, 0, 0));
          artNode.setSiblingIndex(0);
          var sprite = (_artNode$getComponent2 = artNode.getComponent(Sprite)) != null ? _artNode$getComponent2 : artNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          artNode.active = false;
          resources.load(HULEBU_V3_UI_SPRITES.playfield.meldPool, SpriteFrame, function (error, spriteFrame) {
            var _panel$getComponent4;
            if (error || !spriteFrame || !safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
              return;
            }
            (_panel$getComponent4 = panel.getComponent(Graphics)) == null || _panel$getComponent4.clear();
            artNode.active = true;
          });
        };
        _proto.applyRiver = function applyRiver(riverNodes, layout) {
          var y = resolveHulebuPortraitZones(layout).riverY;
          var occupiedCount = riverNodes.filter(function (river) {
            return river.occupied;
          }).length;
          this.drawRiverStatus(y, occupiedCount, riverNodes.length, layout);
          this.riverNodes.forEach(function (node) {
            node.active = false;
          });
        };
        _proto.drawRiverStatus = function drawRiverStatus(y, occupiedCount, capacity, layout) {
          var _this$node$getChildBy4, _status$getComponent, _status$getComponent2, _label$node$getCompon2;
          var status = (_this$node$getChildBy4 = this.node.getChildByName("RiverStatus")) != null ? _this$node$getChildBy4 : new Node("RiverStatus");
          status.layer = this.node.layer;
          if (!status.parent) {
            this.node.addChild(status);
          }
          status.active = true;
          status.setPosition(new Vec3(centerLayoutX(layout.width / 2, layout), centerLayoutY(y + scaleLayoutValue(43, layout.scale), layout), 1));
          var transform = (_status$getComponent = status.getComponent(UITransform)) != null ? _status$getComponent : status.addComponent(UITransform);
          transform.setContentSize(scaleLayoutValue(228, layout.scale), scaleLayoutValue(26, layout.scale));
          var graphics = (_status$getComponent2 = status.getComponent(Graphics)) != null ? _status$getComponent2 : status.addComponent(Graphics);
          graphics.clear();
          graphics.fillColor = this.discardSelectionActive ? new Color(116, 76, 25, 244) : new Color(7, 64, 50, 230);
          graphics.strokeColor = this.discardSelectionActive ? DISCARD_SELECTION_STROKE : PANEL_STROKE;
          graphics.lineWidth = scaleLayoutValue(2, layout.scale);
          graphics.roundRect(-transform.width / 2, -transform.height / 2, transform.width, transform.height, scaleLayoutValue(8, layout.scale));
          graphics.fill();
          graphics.stroke();
          var label = this.ensureLabel(status, "Label");
          label.string = this.discardSelectionActive ? "\u6CB3\u724C\u6551\u573A " + occupiedCount + "/" + capacity + " \xB7 \u70B9\u4E0B\u65B9\u624B\u724C\u79FB\u5165\u6CB3\u724C\u683C" : "\u6CB3\u724C\u6551\u573A " + occupiedCount + "/" + capacity + " \xB7 \u70B9\u53F3\u4FA7\u201C\u5F03\u724C\u201D\u540E\u9009\u62E9";
          label.fontSize = scaleLayoutValue(9, layout.scale);
          label.lineHeight = scaleLayoutValue(13, layout.scale);
          label.color = new Color(255, 237, 191, 255);
          (_label$node$getCompon2 = label.node.getComponent(UITransform)) == null || _label$node$getCompon2.setContentSize(transform.width, transform.height);
        };
        _proto.ensureNode = function ensureNode(prefix, index, width, height, scale) {
          var _node$getComponent, _node$getComponent2;
          var existing = this.node.getChildByName(prefix + "_" + index);
          var node = existing != null ? existing : new Node(prefix + "_" + index);
          node.layer = this.node.layer;
          if (!existing) {
            this.node.addChild(node);
          }
          var uiTransform = (_node$getComponent = node.getComponent(UITransform)) != null ? _node$getComponent : node.addComponent(UITransform);
          uiTransform.setContentSize(scaleLayoutValue(width, scale), scaleLayoutValue(height, scale));
          (_node$getComponent2 = node.getComponent(Graphics)) != null ? _node$getComponent2 : node.addComponent(Graphics);
          this.ensureLabel(node, "FallbackLabel");
          return node;
        };
        _proto.drawMeld = function drawMeld(node, meld, scale) {
          var _node$getComponent3, _uiTransform$width, _uiTransform$height, _badgeLabel$node$getC, _fallbackLabel$node$g;
          var uiTransform = node.getComponent(UITransform);
          var graphics = (_node$getComponent3 = node.getComponent(Graphics)) != null ? _node$getComponent3 : node.addComponent(Graphics);
          var width = (_uiTransform$width = uiTransform == null ? void 0 : uiTransform.width) != null ? _uiTransform$width : scaleLayoutValue(MELD_WIDTH, scale);
          var height = (_uiTransform$height = uiTransform == null ? void 0 : uiTransform.height) != null ? _uiTransform$height : scaleLayoutValue(MELD_HEIGHT, scale);
          graphics.clear();
          graphics.fillColor = PANEL_FILL;
          graphics.strokeColor = PANEL_STROKE;
          graphics.lineWidth = scaleLayoutValue(2, scale);
          graphics.roundRect(-width / 2, -height / 2, width, height, scaleLayoutValue(5, scale));
          graphics.fill();
          graphics.stroke();
          var badgeLabel = this.ensureLabel(node, "BadgeLabel");
          badgeLabel.string = this.getComboLabel(meld.type);
          badgeLabel.fontSize = scaleLayoutValue(12, scale);
          badgeLabel.lineHeight = scaleLayoutValue(15, scale);
          badgeLabel.color = BADGE_TEXT;
          badgeLabel.node.setPosition(new Vec3(0, scaleLayoutValue(15, scale), 2));
          (_badgeLabel$node$getC = badgeLabel.node.getComponent(UITransform)) == null || _badgeLabel$node$getC.setContentSize(scaleLayoutValue(44, scale), scaleLayoutValue(16, scale));
          this.drawBadge(node, badgeLabel.node, scale);
          var fallbackLabel = this.ensureLabel(node, "FallbackLabel");
          fallbackLabel.string = meld.label + " x" + meld.count;
          fallbackLabel.fontSize = scaleLayoutValue(11, scale);
          fallbackLabel.lineHeight = scaleLayoutValue(14, scale);
          fallbackLabel.color = LABEL_TEXT;
          fallbackLabel.node.setPosition(new Vec3(0, scaleLayoutValue(-16, scale), 3));
          (_fallbackLabel$node$g = fallbackLabel.node.getComponent(UITransform)) == null || _fallbackLabel$node$g.setContentSize(scaleLayoutValue(72, scale), scaleLayoutValue(16, scale));
          var occupiedTiles = Math.max(0, Math.min(4, meld.count));
          for (var index = 0; index < 4; index += 1) {
            var tileNode = this.ensureTileArtNode(node, "MeldTile", index, MELD_TILE_WIDTH, MELD_TILE_HEIGHT, scale);
            tileNode.active = index < occupiedTiles;
            tileNode.setPosition(new Vec3(scaleLayoutValue((index - (occupiedTiles - 1) / 2) * 18, scale), scaleLayoutValue(-6, scale), 1));
            if (index < occupiedTiles) {
              this.applyTileSprite(tileNode, meld.prefabKey, meld.label, scale, fallbackLabel);
            }
          }
        };
        _proto.drawBadge = function drawBadge(parent, badgeNode, scale) {
          var graphics = badgeNode.getComponent(Graphics);
          if (!graphics) {
            graphics = badgeNode.addComponent(Graphics);
          }
          var width = scaleLayoutValue(44, scale);
          var height = scaleLayoutValue(16, scale);
          graphics.clear();
          graphics.fillColor = BADGE_FILL;
          graphics.strokeColor = PANEL_STROKE;
          graphics.lineWidth = scaleLayoutValue(1.5, scale);
          graphics.roundRect(-width / 2, -height / 2, width, height, scaleLayoutValue(6, scale));
          graphics.fill();
          graphics.stroke();
        };
        _proto.ensureLabel = function ensureLabel(node, childName) {
          var _node$getChildByName, _labelNode$getCompone, _nodeTransform$width, _nodeTransform$height, _labelNode$getCompone2;
          var labelNode = (_node$getChildByName = node.getChildByName(childName)) != null ? _node$getChildByName : new Node(childName);
          labelNode.layer = node.layer;
          if (!labelNode.parent) {
            node.addChild(labelNode);
          }
          var nodeTransform = node.getComponent(UITransform);
          var labelTransform = (_labelNode$getCompone = labelNode.getComponent(UITransform)) != null ? _labelNode$getCompone : labelNode.addComponent(UITransform);
          labelTransform.setContentSize((_nodeTransform$width = nodeTransform == null ? void 0 : nodeTransform.width) != null ? _nodeTransform$width : 64, (_nodeTransform$height = nodeTransform == null ? void 0 : nodeTransform.height) != null ? _nodeTransform$height : 28);
          var label = (_labelNode$getCompone2 = labelNode.getComponent(Label)) != null ? _labelNode$getCompone2 : labelNode.addComponent(Label);
          label.horizontalAlign = Label.HorizontalAlign.CENTER;
          label.verticalAlign = Label.VerticalAlign.CENTER;
          return label;
        };
        _proto.ensureTileArtNode = function ensureTileArtNode(parent, prefix, index, width, height, scale) {
          var _artNode$getComponent3, _artNode$getComponent4;
          var childName = prefix + "_" + index;
          var artNode = parent.getChildByName(childName);
          if (!artNode) {
            artNode = new Node(childName);
            artNode.layer = parent.layer;
            parent.addChild(artNode);
          }
          var uiTransform = (_artNode$getComponent3 = artNode.getComponent(UITransform)) != null ? _artNode$getComponent3 : artNode.addComponent(UITransform);
          uiTransform.setContentSize(scaleLayoutValue(width, scale), scaleLayoutValue(height, scale));
          var sprite = (_artNode$getComponent4 = artNode.getComponent(Sprite)) != null ? _artNode$getComponent4 : artNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          return artNode;
        };
        _proto.applyTileSprite = function applyTileSprite(tileNode, prefabKey, fallbackText, scale, fallbackLabel) {
          var _tileNode$getComponen,
            _this3 = this;
          var sprite = (_tileNode$getComponen = tileNode.getComponent(Sprite)) != null ? _tileNode$getComponen : tileNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.spriteFrame = null;
          if (!prefabKey) {
            tileNode.active = false;
            fallbackLabel.string = fallbackText;
            fallbackLabel.node.active = true;
            return;
          }
          this.pendingSpriteKeys.set(tileNode, prefabKey);
          this.tileSpriteCatalog.loadTileSpriteFrame(prefabKey, function (spriteFrame) {
            if (_this3.pendingSpriteKeys.get(tileNode) !== prefabKey) {
              return;
            }
            if (!spriteFrame) {
              tileNode.active = false;
              fallbackLabel.string = fallbackText;
              fallbackLabel.node.active = true;
              return;
            }
            if (!safeApplySpriteFrame(tileNode, sprite, spriteFrame)) {
              return;
            }
            tileNode.active = true;
            fallbackLabel.node.active = false;
          });
        };
        _proto.getComboLabel = function getComboLabel(type) {
          if (type === "bugang") {
            return "补杠";
          }
          return type === "gang" ? "杠" : "碰";
        };
        return MeldRiverLayerBinder;
      }(Component), (_descriptor = _applyDecoratedDescriptor(_class2.prototype, "meldNodes", [_dec2], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return [];
        }
      }), _descriptor2 = _applyDecoratedDescriptor(_class2.prototype, "riverNodes", [_dec3], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return [];
        }
      })), _class2)) || _class));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/RunStateMachine.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _createClass, cclegacy;
  return {
    setters: [function (module) {
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        isPauseReturnPhase: isPauseReturnPhase,
        isRunPhase: isRunPhase
      });
      cclegacy._RF.push({}, "4a8e70SyWNPW6KAHW6cO3Tw", "RunStateMachine", undefined);
      var TRANSITIONS = exports('TRANSITIONS', {
        encounterIntro: ["playing.tileEntering"],
        "playing.tileEntering": ["playing.idle", "failed"],
        "playing.idle": ["playing.resolving", "playing.discardChoosing", "paused", "failed"],
        "playing.resolving": ["playing.idle", "playing.comboChoosing", "playing.dangerCheck", "encounterCleared", "failed"],
        "playing.comboChoosing": ["playing.resolving", "playing.idle", "paused"],
        "playing.discardChoosing": ["playing.resolving", "playing.idle", "paused"],
        "playing.dangerCheck": ["playing.idle", "encounterCleared", "failed"],
        encounterCleared: ["rewardChoice", "eventChoice", "bossIntro", "settlement"],
        rewardChoice: ["encounterIntro", "settlement"],
        eventChoice: ["encounterIntro", "settlement"],
        bossIntro: ["encounterIntro"],
        settlement: ["encounterIntro"],
        failed: ["encounterIntro", "settlement"],
        paused: ["playing.idle", "playing.comboChoosing", "playing.discardChoosing"]
      });
      var RUN_PHASES = new Set(Object.keys(TRANSITIONS));
      var TRANSIENT_PHASES = new Set(["playing.tileEntering", "playing.resolving", "playing.dangerCheck"]);
      var PERSISTABLE_PHASES = new Set(["encounterIntro", "playing.idle", "playing.comboChoosing", "playing.discardChoosing", "encounterCleared", "rewardChoice", "eventChoice", "bossIntro", "settlement"]);
      var PAUSE_RETURN_PHASES = new Set(["playing.idle", "playing.comboChoosing", "playing.discardChoosing"]);
      var RunStateMachine = exports('RunStateMachine', /*#__PURE__*/function () {
        function RunStateMachine(initialPhase) {
          if (initialPhase === void 0) {
            initialPhase = "encounterIntro";
          }
          this.currentPhase = void 0;
          this.returnPhase = void 0;
          this.currentPhase = initialPhase;
          this.returnPhase = null;
        }
        RunStateMachine.restore = function restore(phase, pauseReturnPhase) {
          if (!isRunPhase(phase)) {
            throw new Error("Run snapshot has an unknown phase.");
          }
          if (phase === "paused") {
            if (pauseReturnPhase !== null && !isPauseReturnPhase(pauseReturnPhase)) {
              throw new Error("Paused run snapshot has an invalid return phase.");
            }
          } else if (pauseReturnPhase !== null) {
            throw new Error("Only a paused run snapshot may retain a return phase.");
          }
          var run = new RunStateMachine(phase);
          run.returnPhase = pauseReturnPhase;
          return run;
        };
        var _proto = RunStateMachine.prototype;
        _proto.transition = function transition(nextPhase) {
          if (!TRANSITIONS[this.currentPhase].includes(nextPhase)) {
            return false;
          }
          if (nextPhase === "paused") {
            if (!isPauseReturnPhase(this.currentPhase)) {
              return false;
            }
            this.returnPhase = this.currentPhase;
          } else if (this.currentPhase === "paused") {
            if (this.returnPhase !== nextPhase) {
              return false;
            }
            this.returnPhase = null;
          }
          this.currentPhase = nextPhase;
          return true;
        };
        _proto.pause = function pause() {
          return this.transition("paused");
        };
        _proto.resume = function resume() {
          return this.returnPhase !== null && this.transition(this.returnPhase);
        };
        _proto.isStable = function isStable() {
          return !TRANSIENT_PHASES.has(this.currentPhase);
        };
        _proto.isPersistable = function isPersistable() {
          return PERSISTABLE_PHASES.has(this.currentPhase);
        };
        _createClass(RunStateMachine, [{
          key: "phase",
          get: function get() {
            return this.currentPhase;
          }
        }, {
          key: "pauseReturnPhase",
          get: function get() {
            return this.returnPhase;
          }
        }]);
        return RunStateMachine;
      }());
      function isRunPhase(value) {
        return typeof value === "string" && RUN_PHASES.has(value);
      }
      function isPauseReturnPhase(value) {
        return typeof value === "string" && PAUSE_RETURN_PHASES.has(value);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/SaveService.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "2f276GAq6NM17BI3FDn+vhd", "SaveService", undefined);
      var SaveService = exports('SaveService', /*#__PURE__*/function () {
        function SaveService(options) {
          this.options = void 0;
          this.quarantineCounter = 0;
          this.options = options;
        }
        var _proto = SaveService.prototype;
        _proto.save = function save(value) {
          var bytes;
          try {
            var validatedValue = this.options.validate(value);
            if (!this.options.canPersist(validatedValue)) {
              return {
                status: "rejected",
                reason: "Payload is not in a persistable phase."
              };
            }
            var envelope = {
              schemaVersion: this.options.schemaVersion,
              contentVersion: this.options.contentVersion,
              savedAt: this.options.now(),
              value: this.options.codec.encode(validatedValue)
            };
            bytes = JSON.stringify(envelope);
          } catch (error) {
            return {
              status: "rejected",
              reason: errorMessage(error)
            };
          }
          var tempKey = this.options.key + ".tmp";
          try {
            this.options.storage.setItem(tempKey, bytes);
          } catch (error) {
            return {
              status: "error",
              stage: "temp-write",
              error: error
            };
          }
          try {
            var readback = this.options.storage.getItem(tempKey);
            if (readback !== bytes) {
              throw new Error("Temporary save byte readback did not match the serialized envelope.");
            }
            this.decodeCurrentEnvelope(readback);
          } catch (error) {
            return {
              status: "error",
              stage: "temp-readback",
              error: error
            };
          }
          var previousPrimary;
          try {
            previousPrimary = this.options.storage.getItem(this.options.key);
          } catch (error) {
            return {
              status: "error",
              stage: "primary-write",
              error: error
            };
          }
          try {
            this.options.storage.setItem(this.options.key, bytes);
          } catch (error) {
            this.restorePrimary(previousPrimary);
            return {
              status: "error",
              stage: "primary-write",
              error: error
            };
          }
          var warnings = [];
          try {
            this.options.storage.removeItem(tempKey);
          } catch (error) {
            warnings.push("Temporary save cleanup failed: " + errorMessage(error));
          }
          return {
            status: "committed",
            warnings: warnings
          };
        };
        _proto.load = function load() {
          var raw;
          try {
            raw = this.options.storage.getItem(this.options.key);
          } catch (error) {
            return {
              status: "error",
              stage: "read",
              error: error
            };
          }
          if (raw === null) {
            return {
              status: "empty"
            };
          }
          try {
            var decoded = this.decodeStoredBytes(raw);
            return {
              status: "loaded",
              value: decoded.value,
              migrated: decoded.migrated
            };
          } catch (error) {
            return this.quarantine(raw, errorMessage(error));
          }
        };
        _proto.clear = function clear() {
          try {
            this.options.storage.removeItem(this.options.key);
            return {
              status: "cleared"
            };
          } catch (error) {
            return {
              status: "error",
              error: error
            };
          }
        };
        _proto.decodeStoredBytes = function decodeStoredBytes(raw) {
          var parsed = JSON.parse(raw);
          if (!isSaveEnvelope(parsed)) {
            return this.decodePayload(parsed, 0);
          }
          if (!Number.isInteger(parsed.schemaVersion) || parsed.schemaVersion < 0) {
            throw new Error("Unknown save schemaVersion: " + String(parsed.schemaVersion) + ".");
          }
          if (parsed.schemaVersion > this.options.schemaVersion) {
            throw new Error("Save schemaVersion " + parsed.schemaVersion + " is newer than supported version " + this.options.schemaVersion + ".");
          }
          if (parsed.contentVersion !== this.options.contentVersion) {
            throw new Error("Incompatible contentVersion: " + String(parsed.contentVersion) + ".");
          }
          requireSavedAt(parsed.savedAt);
          return this.decodePayload(parsed.value, parsed.schemaVersion);
        };
        _proto.decodeCurrentEnvelope = function decodeCurrentEnvelope(raw) {
          var parsed = JSON.parse(raw);
          if (!isSaveEnvelope(parsed)) {
            throw new Error("Temporary save did not contain an envelope.");
          }
          if (parsed.schemaVersion !== this.options.schemaVersion) {
            throw new Error("Unexpected temporary schemaVersion: " + String(parsed.schemaVersion) + ".");
          }
          if (parsed.contentVersion !== this.options.contentVersion) {
            throw new Error("Unexpected temporary contentVersion: " + String(parsed.contentVersion) + ".");
          }
          requireSavedAt(parsed.savedAt);
          return this.decodePersistable(parsed.value);
        };
        _proto.decodePayload = function decodePayload(payload, sourceVersion) {
          var version = sourceVersion;
          var migratedPayload = payload;
          while (version < this.options.schemaVersion) {
            var _this$options$migrati;
            var migration = (_this$options$migrati = this.options.migrations) == null ? void 0 : _this$options$migrati[version];
            if (!migration) {
              throw new Error("Unsupported save schemaVersion: " + version + ".");
            }
            migratedPayload = migration(migratedPayload);
            version += 1;
          }
          var value = this.decodePersistable(migratedPayload);
          return {
            value: value,
            migrated: sourceVersion !== this.options.schemaVersion
          };
        };
        _proto.decodeAndValidate = function decodeAndValidate(payload) {
          return this.options.validate(this.options.codec.decode(payload));
        };
        _proto.decodePersistable = function decodePersistable(payload) {
          var value = this.decodeAndValidate(payload);
          if (!this.options.canPersist(value)) {
            throw new Error("Decoded payload is not in a persistable phase.");
          }
          return value;
        };
        _proto.quarantine = function quarantine(raw, reason) {
          var quarantineKey;
          try {
            var timestamp = this.options.now();
            do {
              var counter = this.quarantineCounter;
              this.quarantineCounter += 1;
              quarantineKey = this.options.key + ".quarantine." + timestamp + "." + counter;
            } while (this.options.storage.getItem(quarantineKey) !== null);
            this.options.storage.setItem(quarantineKey, raw);
          } catch (error) {
            return {
              status: "error",
              stage: "quarantine-write",
              error: error
            };
          }
          try {
            var readback = this.options.storage.getItem(quarantineKey);
            if (readback !== raw) {
              throw new Error("Quarantine byte verification failed.");
            }
          } catch (error) {
            return {
              status: "error",
              stage: "quarantine-verify",
              error: error
            };
          }
          try {
            this.options.storage.removeItem(this.options.key);
          } catch (error) {
            this.restorePrimaryAfterFailedRemoval(raw);
            return {
              status: "error",
              stage: "primary-remove",
              error: error
            };
          }
          return {
            status: "quarantined",
            key: quarantineKey,
            reason: reason
          };
        };
        _proto.restorePrimaryAfterFailedRemoval = function restorePrimaryAfterFailedRemoval(raw) {
          try {
            if (this.options.storage.getItem(this.options.key) === null) {
              this.options.storage.setItem(this.options.key, raw);
            }
          } catch (_unused) {
            // The original primary is already retained by ports with failure-before-mutation semantics.
          }
        };
        _proto.restorePrimary = function restorePrimary(previousPrimary) {
          try {
            if (previousPrimary === null) {
              this.options.storage.removeItem(this.options.key);
            } else {
              this.options.storage.setItem(this.options.key, previousPrimary);
            }
          } catch (_unused2) {
            // StoragePort cannot expose a stronger rollback primitive.
          }
        };
        return SaveService;
      }());
      function isSaveEnvelope(value) {
        if (value === null || typeof value !== "object" || Array.isArray(value)) {
          return false;
        }
        var record = value;
        return Object.prototype.hasOwnProperty.call(record, "schemaVersion") && Object.prototype.hasOwnProperty.call(record, "contentVersion") && Object.prototype.hasOwnProperty.call(record, "savedAt") && Object.prototype.hasOwnProperty.call(record, "value");
      }
      function errorMessage(error) {
        return error instanceof Error ? error.message : String(error);
      }
      function requireSavedAt(value) {
        if (typeof value !== "string" || value.length === 0) {
          throw new Error("Save envelope savedAt must be a non-empty string.");
        }
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/SlotLayerBinder.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './HulebuSampleSceneModel.ts', './HulebuTileSpriteCatalog.ts', './HulebuSpriteSafety.ts', './HulebuFormalUiCatalog.ts', './HulebuPortraitLayout.ts'], function (exports) {
  var _applyDecoratedDescriptor, _inheritsLoose, _initializerDefineProperty, _assertThisInitialized, cclegacy, _decorator, Color, Node, Sprite, resources, SpriteFrame, UITransform, Vec3, Graphics, Button, Label, Component, scaleLayoutValue, centerLayoutX, centerLayoutY, resolveHulebuRuntimeLayout, HulebuTileSpriteCatalog, safeApplySpriteFrame, HULEBU_FORMAL_UI_SPRITES, resolveHulebuPortraitZones;
  return {
    setters: [function (module) {
      _applyDecoratedDescriptor = module.applyDecoratedDescriptor;
      _inheritsLoose = module.inheritsLoose;
      _initializerDefineProperty = module.initializerDefineProperty;
      _assertThisInitialized = module.assertThisInitialized;
    }, function (module) {
      cclegacy = module.cclegacy;
      _decorator = module._decorator;
      Color = module.Color;
      Node = module.Node;
      Sprite = module.Sprite;
      resources = module.resources;
      SpriteFrame = module.SpriteFrame;
      UITransform = module.UITransform;
      Vec3 = module.Vec3;
      Graphics = module.Graphics;
      Button = module.Button;
      Label = module.Label;
      Component = module.Component;
    }, function (module) {
      scaleLayoutValue = module.scaleLayoutValue;
      centerLayoutX = module.centerLayoutX;
      centerLayoutY = module.centerLayoutY;
      resolveHulebuRuntimeLayout = module.resolveHulebuRuntimeLayout;
    }, function (module) {
      HulebuTileSpriteCatalog = module.HulebuTileSpriteCatalog;
    }, function (module) {
      safeApplySpriteFrame = module.safeApplySpriteFrame;
    }, function (module) {
      HULEBU_FORMAL_UI_SPRITES = module.HULEBU_FORMAL_UI_SPRITES;
    }, function (module) {
      resolveHulebuPortraitZones = module.resolveHulebuPortraitZones;
    }],
    execute: function () {
      var _dec, _dec2, _dec3, _class, _class2, _descriptor, _descriptor2;
      cclegacy._RF.push({}, "d1342NpP3xO4JLAz9876BCi", "SlotLayerBinder", undefined);
      var ccclass = _decorator.ccclass,
        property = _decorator.property;
      var CELL_WIDTH = 40;
      var CELL_HEIGHT = 54;
      var CELL_GAP = 5;
      var WOOD_SLOT_FILL = new Color(67, 42, 29, 255);
      var WOOD_SLOT_STROKE = new Color(154, 97, 57, 255);
      var OCCUPIED_SLOT_FILL = new Color(255, 249, 236, 255);
      var DISCARD_SLOT_FILL = new Color(255, 237, 174, 255);
      var DISCARD_SLOT_STROKE = new Color(241, 181, 55, 255);
      var HAND_SLOTS_SPRITE_PATH = HULEBU_FORMAL_UI_SPRITES.board.handSlots;
      var SlotLayerBinder = exports('SlotLayerBinder', (_dec = ccclass("SlotLayerBinder"), _dec2 = property([Node]), _dec3 = property([Node]), _dec(_class = (_class2 = /*#__PURE__*/function (_Component) {
        _inheritsLoose(SlotLayerBinder, _Component);
        function SlotLayerBinder() {
          var _this;
          for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
            args[_key] = arguments[_key];
          }
          _this = _Component.call.apply(_Component, [this].concat(args)) || this;
          _initializerDefineProperty(_this, "slotNodes", _descriptor, _assertThisInitialized(_this));
          _initializerDefineProperty(_this, "reserveNodes", _descriptor2, _assertThisInitialized(_this));
          _this.slotClickHandler = null;
          _this.slotTouchHandlers = new WeakMap();
          _this.tileSpriteCatalog = new HulebuTileSpriteCatalog();
          _this.pendingSpriteKeys = new WeakMap();
          _this.discardSelectionActive = false;
          return _this;
        }
        var _proto = SlotLayerBinder.prototype;
        _proto.setSlotClickHandler = function setSlotClickHandler(handler) {
          this.slotClickHandler = handler;
        };
        _proto.setDiscardSelectionActive = function setDiscardSelectionActive(active) {
          this.discardSelectionActive = active;
        };
        _proto.applySlotNodes = function applySlotNodes(slotModels, reserveModels) {
          var _this$node$getChildBy;
          var layout = this.getVisibleLayout();
          this.hideSlotTrayArt();
          this.applyCells("Slot", this.node, this.slotNodes, slotModels, layout.slotY, layout);
          this.applyCells("Reserve", (_this$node$getChildBy = this.node.getChildByName("ReserveRoot")) != null ? _this$node$getChildBy : this.node, this.reserveNodes, reserveModels, layout.reserveY, layout);
        }

        /** 河牌复用底部原备用槽位置；河牌不再在牌桌上方重复绘制。 */;
        _proto.applyRiverNodes = function applyRiverNodes(riverModels) {
          var _this$node$getChildBy2;
          var layout = this.getVisibleLayout();
          var cells = riverModels.map(function (river) {
            return {
              name: river.name,
              index: river.index,
              tileId: river.tileId,
              label: river.label,
              occupied: river.occupied,
              prefabKey: river.prefabKey
            };
          });
          this.applyCells("River", (_this$node$getChildBy2 = this.node.getChildByName("ReserveRoot")) != null ? _this$node$getChildBy2 : this.node, this.reserveNodes, cells, layout.reserveY, layout);
        };
        _proto.applySlotTrayArt = function applySlotTrayArt(layout) {
          var _trayNode$getComponen;
          var trayNode = this.ensureSlotTrayArtNode(layout);
          var sprite = (_trayNode$getComponen = trayNode.getComponent(Sprite)) != null ? _trayNode$getComponen : trayNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          resources.load(HAND_SLOTS_SPRITE_PATH, SpriteFrame, function (error, spriteFrame) {
            if (error || !spriteFrame) {
              trayNode.active = false;
              return;
            }
            if (!safeApplySpriteFrame(trayNode, sprite, spriteFrame)) {
              return;
            }
            trayNode.active = true;
          });
        };
        _proto.hideSlotTrayArt = function hideSlotTrayArt() {
          var trayNode = this.node.getChildByName("SlotTrayArt");
          if (trayNode) {
            trayNode.active = false;
          }
        };
        _proto.ensureSlotTrayArtNode = function ensureSlotTrayArtNode(layout) {
          var _trayNode$getComponen2;
          var trayNode = this.node.getChildByName("SlotTrayArt");
          if (!trayNode) {
            trayNode = new Node("SlotTrayArt");
            trayNode.layer = this.node.layer;
            this.node.addChild(trayNode);
          }
          var uiTransform = (_trayNode$getComponen2 = trayNode.getComponent(UITransform)) != null ? _trayNode$getComponen2 : trayNode.addComponent(UITransform);
          uiTransform.setContentSize(scaleLayoutValue(574, layout.scale), scaleLayoutValue(138, layout.scale));
          trayNode.setPosition(new Vec3(centerLayoutX(layout.centerX, layout), centerLayoutY(layout.slotY, layout), -2));
          trayNode.setSiblingIndex(0);
          return trayNode;
        };
        _proto.applyCells = function applyCells(prefix, root, nodes, models, y, layout) {
          var _this2 = this;
          var scale = layout.scale;
          var cellWidth = scaleLayoutValue(CELL_WIDTH, scale);
          var cellGap = scaleLayoutValue(CELL_GAP, scale);
          var width = models.length * cellWidth + Math.max(0, models.length - 1) * cellGap;
          nodes.forEach(function (node, index) {
            if (index >= models.length) {
              node.active = false;
            }
          });
          models.forEach(function (model, index) {
            var _nodes$index, _model$label;
            var node = (_nodes$index = nodes[index]) != null ? _nodes$index : _this2.ensureCellNode(root, prefix, index, scale);
            nodes[index] = node;
            node.name = model.name;
            node.active = true;
            var cellX = layout.centerX + index * (cellWidth + cellGap) - width / 2 + cellWidth / 2;
            node.setPosition(new Vec3(centerLayoutX(cellX, layout), centerLayoutY(y, layout), 0));
            _this2.applyCellVisual(node, model, scale, prefix);
            _this2.bindCellClick(node, model, prefix);
            var label = _this2.ensureCellLabel(node, scale);
            _this2.configureLabel(label, scale);
            label.node.active = model.occupied;
            label.node.setSiblingIndex(node.children.length - 1);
            label.string = (_model$label = model.label) != null ? _model$label : "";
            _this2.applyCellSprite(node, model, scale, label);
          });
        };
        _proto.ensureCellNode = function ensureCellNode(root, prefix, index, scale) {
          var existing = root.getChildByName(prefix + "_" + index);
          if (existing) {
            return existing;
          }
          var node = new Node(prefix + "_" + index);
          node.layer = root.layer;
          root.addChild(node);
          node.addComponent(UITransform).setContentSize(scaleLayoutValue(CELL_WIDTH, scale), scaleLayoutValue(CELL_HEIGHT, scale));
          node.addComponent(Graphics);
          node.addComponent(Button);
          var labelNode = new Node("Label");
          labelNode.layer = root.layer;
          node.addChild(labelNode);
          labelNode.addComponent(UITransform).setContentSize(scaleLayoutValue(CELL_WIDTH, scale), scaleLayoutValue(CELL_HEIGHT, scale));
          var label = labelNode.addComponent(Label);
          this.configureLabel(label, scale);
          return node;
        };
        _proto.bindCellClick = function bindCellClick(node, model, prefix) {
          var _node$getComponent,
            _this3 = this;
          var existing = this.slotTouchHandlers.get(node);
          if (existing) {
            node.off(Node.EventType.TOUCH_END, existing, this);
            node.off(Button.EventType.CLICK, existing, this);
          }
          var button = (_node$getComponent = node.getComponent(Button)) != null ? _node$getComponent : node.addComponent(Button);
          button.interactable = prefix === "Slot" && model.occupied && this.discardSelectionActive;
          var handler = function handler() {
            if (prefix !== "Slot" || !model.occupied || !_this3.discardSelectionActive) {
              return;
            }
            _this3.slotClickHandler == null || _this3.slotClickHandler(model.index);
          };
          node.on(Node.EventType.TOUCH_END, handler, this);
          node.on(Button.EventType.CLICK, handler, this);
          this.slotTouchHandlers.set(node, handler);
        };
        _proto.applyCellVisual = function applyCellVisual(node, model, scale, prefix) {
          var _node$getComponent2, _node$getComponent3;
          var cellWidth = scaleLayoutValue(CELL_WIDTH, scale);
          var cellHeight = scaleLayoutValue(CELL_HEIGHT, scale);
          var uiTransform = (_node$getComponent2 = node.getComponent(UITransform)) != null ? _node$getComponent2 : node.addComponent(UITransform);
          uiTransform.setContentSize(cellWidth, cellHeight);
          var graphics = (_node$getComponent3 = node.getComponent(Graphics)) != null ? _node$getComponent3 : node.addComponent(Graphics);
          graphics.clear();
          var isDiscardTarget = prefix === "Slot" && model.occupied && this.discardSelectionActive;
          graphics.fillColor = isDiscardTarget ? DISCARD_SLOT_FILL : model.occupied ? OCCUPIED_SLOT_FILL : WOOD_SLOT_FILL;
          graphics.strokeColor = isDiscardTarget ? DISCARD_SLOT_STROKE : model.occupied ? new Color(191, 133, 67, 255) : WOOD_SLOT_STROKE;
          graphics.lineWidth = scaleLayoutValue(isDiscardTarget ? 5 : 3, scale);
          graphics.roundRect(-cellWidth / 2, -cellHeight / 2, cellWidth, cellHeight, scaleLayoutValue(6, scale));
          graphics.fill();
          graphics.stroke();
          this.applyHandSlotSprite(node, scale, isDiscardTarget);
        };
        _proto.applyHandSlotSprite = function applyHandSlotSprite(node, scale, highlighted) {
          var _artNode$getComponent, _artNode$getComponent2;
          var artNode = node.getChildByName("HandSlotArt");
          if (!artNode) {
            artNode = new Node("HandSlotArt");
            artNode.layer = node.layer;
            node.addChild(artNode);
          }
          var uiTransform = (_artNode$getComponent = artNode.getComponent(UITransform)) != null ? _artNode$getComponent : artNode.addComponent(UITransform);
          uiTransform.setContentSize(scaleLayoutValue(CELL_WIDTH, scale), scaleLayoutValue(CELL_HEIGHT, scale));
          artNode.setPosition(new Vec3(0, 0, 0));
          artNode.setSiblingIndex(0);
          var sprite = (_artNode$getComponent2 = artNode.getComponent(Sprite)) != null ? _artNode$getComponent2 : artNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.color = highlighted ? new Color(255, 231, 160, 255) : Color.WHITE;
          artNode.active = false;
          resources.load(HAND_SLOTS_SPRITE_PATH, SpriteFrame, function (error, spriteFrame) {
            var _node$getComponent4;
            if (error || !spriteFrame || !safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
              return;
            }
            (_node$getComponent4 = node.getComponent(Graphics)) == null || _node$getComponent4.clear();
            artNode.active = true;
          });
        };
        _proto.applyCellSprite = function applyCellSprite(node, model, scale, label) {
          var _artNode$getComponent3,
            _this4 = this;
          var artNode = this.ensureCellArtNode(node, scale);
          var sprite = (_artNode$getComponent3 = artNode.getComponent(Sprite)) != null ? _artNode$getComponent3 : artNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.spriteFrame = null;
          artNode.active = false;
          label.node.active = model.occupied;
          var tileKey = model.prefabKey;
          if (!model.occupied || !tileKey) {
            return;
          }
          this.pendingSpriteKeys.set(node, tileKey);
          this.tileSpriteCatalog.loadTileSpriteFrame(tileKey, function (spriteFrame) {
            if (_this4.pendingSpriteKeys.get(node) !== tileKey || !spriteFrame) {
              return;
            }
            if (!safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
              return;
            }
            artNode.active = true;
            label.node.active = false;
          });
        };
        _proto.ensureCellLabel = function ensureCellLabel(node, scale) {
          var _node$getChildByName, _labelNode$getCompone, _labelNode$getCompone2;
          var labelNode = (_node$getChildByName = node.getChildByName("Label")) != null ? _node$getChildByName : new Node("Label");
          labelNode.layer = node.layer;
          if (!labelNode.parent) {
            node.addChild(labelNode);
          }
          labelNode.active = true;
          var labelTransform = (_labelNode$getCompone = labelNode.getComponent(UITransform)) != null ? _labelNode$getCompone : labelNode.addComponent(UITransform);
          labelTransform.setContentSize(scaleLayoutValue(CELL_WIDTH, scale), scaleLayoutValue(CELL_HEIGHT, scale));
          return (_labelNode$getCompone2 = labelNode.getComponent(Label)) != null ? _labelNode$getCompone2 : labelNode.addComponent(Label);
        };
        _proto.ensureCellArtNode = function ensureCellArtNode(parent, scale) {
          var _artNode$getComponent4;
          var artNode = parent.getChildByName("TileArt");
          if (!artNode) {
            artNode = new Node("TileArt");
            artNode.layer = parent.layer;
            parent.addChild(artNode);
          }
          var uiTransform = (_artNode$getComponent4 = artNode.getComponent(UITransform)) != null ? _artNode$getComponent4 : artNode.addComponent(UITransform);
          uiTransform.setContentSize(scaleLayoutValue(CELL_WIDTH, scale), scaleLayoutValue(CELL_HEIGHT, scale));
          artNode.setSiblingIndex(parent.children.length - 1);
          return artNode;
        };
        _proto.configureLabel = function configureLabel(label, scale) {
          var _label$node$getCompon;
          var width = scaleLayoutValue(CELL_WIDTH, scale);
          var height = scaleLayoutValue(CELL_HEIGHT, scale);
          label.node.setPosition(new Vec3(0, 0, 1));
          (_label$node$getCompon = label.node.getComponent(UITransform)) == null || _label$node$getCompon.setContentSize(width, height);
          label.fontSize = scaleLayoutValue(16, scale);
          label.lineHeight = scaleLayoutValue(20, scale);
          label.horizontalAlign = Label.HorizontalAlign.CENTER;
          label.verticalAlign = Label.VerticalAlign.CENTER;
          label.color = new Color(56, 42, 32, 255);
        };
        _proto.getVisibleLayout = function getVisibleLayout() {
          var visibleSize = getVisibleLayoutSize();
          var zones = resolveHulebuPortraitZones(visibleSize);
          return {
            width: visibleSize.width,
            height: visibleSize.height,
            centerX: Math.round(visibleSize.width / 2),
            slotY: zones.slotY,
            reserveY: zones.reserveY,
            scale: visibleSize.scale
          };
        };
        return SlotLayerBinder;
      }(Component), (_descriptor = _applyDecoratedDescriptor(_class2.prototype, "slotNodes", [_dec2], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return [];
        }
      }), _descriptor2 = _applyDecoratedDescriptor(_class2.prototype, "reserveNodes", [_dec3], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return [];
        }
      })), _class2)) || _class));
      function getVisibleLayoutSize() {
        var visibleSize = resolveHulebuRuntimeLayout();
        return {
          width: visibleSize.width,
          height: visibleSize.height,
          cssHeight: visibleSize.cssHeight,
          scale: visibleSize.scale
        };
      }
      cclegacy._RF.pop();
    }
  };
});

(function(r) {
  r('virtual:///prerequisite-imports/main', 'chunks:///_virtual/main'); 
})(function(mid, cid) {
    System.register(mid, [cid], function (_export, _context) {
    return {
        setters: [function(_m) {
            var _exportObj = {};

            for (var _key in _m) {
              if (_key !== "default" && _key !== "__esModule") _exportObj[_key] = _m[_key];
            }
      
            _export(_exportObj);
        }],
        execute: function () { }
    };
    });
});