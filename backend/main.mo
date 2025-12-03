import OrderedMap "mo:base/OrderedMap";
import Array "mo:base/Array";
import Text "mo:base/Text";
import Iter "mo:base/Iter";
import Principal "mo:base/Principal";
import Debug "mo:base/Debug";

import AccessControl "authorization/access-control";

persistent actor BJJLearningPath {
  transient let textMap = OrderedMap.Make<Text>(Text.compare);
  transient let principalMap = OrderedMap.Make<Principal>(Principal.compare);

  var techniques : OrderedMap.Map<Text, Technique> = textMap.empty<Technique>();
  var learningPath : OrderedMap.Map<Principal, [Text]> = principalMap.empty<[Text]>();
  var notes : OrderedMap.Map<Principal, OrderedMap.Map<Text, Note>> = principalMap.empty<OrderedMap.Map<Text, Note>>();
  var userProfiles : OrderedMap.Map<Principal, UserProfile> = principalMap.empty<UserProfile>();

  // Initialize the user system state
  let accessControlState = AccessControl.initState();

  type Technique = {
    id : Text;
    name : Text;
    description : Text;
    visualReference : Text;
    category : Category;
    difficulty : Difficulty;
    motionDetails : MotionDetails;
    previousPositions : [Text];
    nextPositions : [Text];
    keyPoints : [KeyPoint];
    derivedTechniques : [DerivedTechnique];
  };

  type Category = {
    #standing;
    #guard;
    #mount;
    #sideControl;
    #backControl;
    #submission;
    #transition;
    #other;
  };

  type Difficulty = {
    #beginner;
    #intermediate;
    #advanced;
  };

  type MotionDetails = {
    direction : Text;
    flow : Text;
    keyPoints : [Text];
    animationReference : Text;
    startPosition3D : Position3D;
    endPosition3D : Position3D;
    keyframes : [Keyframe];
  };

  type Position3D = {
    x : Float;
    y : Float;
    z : Float;
  };

  type Keyframe = {
    time : Float;
    position : Position3D;
    rotation : Rotation3D;
  };

  type Rotation3D = {
    x : Float;
    y : Float;
    z : Float;
  };

  type KeyPoint = {
    step : Nat;
    description : Text;
    grip : Text;
    bodyAngle : Text;
    leverage : Text;
    timing : Text;
  };

  type DerivedTechnique = {
    id : Text;
    name : Text;
    description : Text;
    type_ : DerivedType;
    referenceTechnique : Text;
  };

  type DerivedType = {
    #defense;
    #counter;
    #variation;
    #advanced;
  };

  type Note = {
    me : Text;
    opponent : Text;
  };

  type UserProfile = {
    name : Text;
    // Add other user metadata if needed
  };

  // Access Control Functions
  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can save profiles");
    };
    principalMap.get(userProfiles, caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Debug.trap("Unauthorized: Only admins can view other users' profiles");
    };
    principalMap.get(userProfiles, user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles := principalMap.put(userProfiles, caller, profile);
  };

  // Technique Management Functions (accessible to all callers in single-user app)
  public shared ({ caller }) func createTechnique(id : Text, name : Text, description : Text, visualReference : Text, category : Category, difficulty : Difficulty, motionDetails : MotionDetails, previousPositions : [Text], nextPositions : [Text], keyPoints : [KeyPoint], derivedTechniques : [DerivedTechnique]) : async () {
    let technique : Technique = {
      id;
      name;
      description;
      visualReference;
      category;
      difficulty;
      motionDetails;
      previousPositions;
      nextPositions;
      keyPoints;
      derivedTechniques;
    };
    techniques := textMap.put(techniques, id, technique);
  };

  public shared ({ caller }) func updateTechnique(id : Text, name : Text, description : Text, visualReference : Text, category : Category, difficulty : Difficulty, motionDetails : MotionDetails, previousPositions : [Text], nextPositions : [Text], keyPoints : [KeyPoint], derivedTechniques : [DerivedTechnique]) : async Bool {
    switch (textMap.get(techniques, id)) {
      case (null) { false };
      case (?_) {
        let updatedTechnique : Technique = {
          id;
          name;
          description;
          visualReference;
          category;
          difficulty;
          motionDetails;
          previousPositions;
          nextPositions;
          keyPoints;
          derivedTechniques;
        };
        techniques := textMap.put(techniques, id, updatedTechnique);
        true;
      };
    };
  };

  public shared ({ caller }) func deleteTechnique(id : Text) : async Bool {
    switch (textMap.get(techniques, id)) {
      case (null) { false };
      case (?_) {
        techniques := textMap.delete(techniques, id);
        true;
      };
    };
  };

  public shared ({ caller }) func preloadTechniques() : async () {
    let preloadedTechniques : [Technique] = [
      {
        id = "standing";
        name = "站立姿势";
        description = "起始站立姿势";
        visualReference = "standing.png";
        category = #standing;
        difficulty = #beginner;
        motionDetails = {
          direction = "vertical";
          flow = "static";
          keyPoints = ["双脚与肩同宽", "保持直立姿势"];
          animationReference = "standing_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          keyframes = [];
        };
        previousPositions = [];
        nextPositions = ["double_leg_takedown", "guard_pull"];
        keyPoints = [
          {
            step = 1;
            description = "保持直立姿势";
            grip = "无";
            bodyAngle = "vertical";
            leverage = "基础";
            timing = "static";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "double_leg_takedown";
        name = "双腿抱摔";
        description = "经典摔跤技术";
        visualReference = "double_leg.gif";
        category = #standing;
        difficulty = #beginner;
        motionDetails = {
          direction = "forward";
          flow = "explosive";
          keyPoints = ["重心下移", "穿透步", "推进"];
          animationReference = "double_leg_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 1.0; y = 0.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 1.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["standing"];
        nextPositions = ["side_control", "mount"];
        keyPoints = [
          {
            step = 1;
            description = "重心下移";
            grip = "双腿";
            bodyAngle = "forward";
            leverage = "推进";
            timing = "explosive";
          },
        ];
        derivedTechniques = [
          {
            id = "sprawl";
            name = "防摔技术";
            description = "双腿抱摔的防御";
            type_ = #defense;
            referenceTechnique = "double_leg_takedown";
          },
        ];
      },
      {
        id = "guard_pull";
        name = "拉入护卫";
        description = "从站立过渡到护卫";
        visualReference = "guard_pull.gif";
        category = #guard;
        difficulty = #beginner;
        motionDetails = {
          direction = "downward";
          flow = "controlled";
          keyPoints = ["抓握", "坐下", "双腿缠绕"];
          animationReference = "guard_pull_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 0.0; y = -1.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 0.0; y = -1.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["standing"];
        nextPositions = ["closed_guard", "open_guard"];
        keyPoints = [
          {
            step = 1;
            description = "抓握并坐下";
            grip = "衣领/袖子";
            bodyAngle = "downward";
            leverage = "拉动";
            timing = "controlled";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "closed_guard";
        name = "闭合护卫";
        description = "双腿缠绕对手";
        visualReference = "closed_guard.png";
        category = #guard;
        difficulty = #beginner;
        motionDetails = {
          direction = "static";
          flow = "controlled";
          keyPoints = ["双腿锁住", "髋部主动"];
          animationReference = "closed_guard_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          keyframes = [];
        };
        previousPositions = ["guard_pull"];
        nextPositions = ["armbar", "triangle_choke", "sweep"];
        keyPoints = [
          {
            step = 1;
            description = "双腿缠绕对手";
            grip = "双腿";
            bodyAngle = "horizontal";
            leverage = "控制";
            timing = "static";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "side_control";
        name = "侧控";
        description = "主导上位控制";
        visualReference = "side_control.png";
        category = #sideControl;
        difficulty = #beginner;
        motionDetails = {
          direction = "lateral";
          flow = "pressure";
          keyPoints = ["胸贴胸", "髋部低"];
          animationReference = "side_control_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 1.0; y = 0.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 1.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["double_leg_takedown"];
        nextPositions = ["mount", "knee_on_belly"];
        keyPoints = [
          {
            step = 1;
            description = "胸贴胸控制";
            grip = "腋下控制";
            bodyAngle = "lateral";
            leverage = "压力";
            timing = "controlled";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "mount";
        name = "骑乘位";
        description = "主导上位姿势";
        visualReference = "mount.png";
        category = #mount;
        difficulty = #beginner;
        motionDetails = {
          direction = "vertical";
          flow = "pressure";
          keyPoints = ["膝盖分开", "髋部低"];
          animationReference = "mount_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 0.0; y = 1.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 0.0; y = 1.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["double_leg_takedown", "side_control"];
        nextPositions = ["armbar", "americana", "back_control"];
        keyPoints = [
          {
            step = 1;
            description = "膝盖分开，髋部低";
            grip = "无";
            bodyAngle = "vertical";
            leverage = "压力";
            timing = "controlled";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "back_control";
        name = "背部控制";
        description = "控制对手背部";
        visualReference = "back_control.png";
        category = #backControl;
        difficulty = #intermediate;
        motionDetails = {
          direction = "behind";
          flow = "control";
          keyPoints = ["双腿钩住", "安全带抓握"];
          animationReference = "back_control_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 0.0; y = 0.0; z = -1.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 0.0; y = 0.0; z = -1.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["mount"];
        nextPositions = ["rear_naked_choke"];
        keyPoints = [
          {
            step = 1;
            description = "双腿钩住，安全带抓握";
            grip = "安全带";
            bodyAngle = "behind";
            leverage = "控制";
            timing = "controlled";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "armbar";
        name = "十字固";
        description = "关节技";
        visualReference = "armbar.gif";
        category = #submission;
        difficulty = #beginner;
        motionDetails = {
          direction = "lateral";
          flow = "explosive";
          keyPoints = ["髋部上提", "控制手臂"];
          animationReference = "armbar_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 1.0; y = 0.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 1.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["closed_guard", "mount"];
        nextPositions = [];
        keyPoints = [
          {
            step = 1;
            description = "控制手臂，髋部上提";
            grip = "手腕";
            bodyAngle = "lateral";
            leverage = "伸展";
            timing = "explosive";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "triangle_choke";
        name = "三角绞";
        description = "护卫位降服技";
        visualReference = "triangle_choke.gif";
        category = #submission;
        difficulty = #intermediate;
        motionDetails = {
          direction = "downward";
          flow = "controlled";
          keyPoints = ["腿绕肩", "双腿锁住"];
          animationReference = "triangle_choke_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 0.0; y = -1.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 0.0; y = -1.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["closed_guard"];
        nextPositions = [];
        keyPoints = [
          {
            step = 1;
            description = "腿绕肩，双腿锁住";
            grip = "双腿";
            bodyAngle = "downward";
            leverage = "绞技";
            timing = "controlled";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "americana";
        name = "美式锁";
        description = "肩部关节技";
        visualReference = "americana.gif";
        category = #submission;
        difficulty = #beginner;
        motionDetails = {
          direction = "lateral";
          flow = "pressure";
          keyPoints = ["手肘贴地", "手腕控制"];
          animationReference = "americana_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 1.0; y = 0.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 1.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["mount"];
        nextPositions = [];
        keyPoints = [
          {
            step = 1;
            description = "手肘贴地，手腕控制";
            grip = "手腕";
            bodyAngle = "lateral";
            leverage = "肩部锁";
            timing = "controlled";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "rear_naked_choke";
        name = "裸绞";
        description = "背部控制降服技";
        visualReference = "rear_naked_choke.gif";
        category = #submission;
        difficulty = #intermediate;
        motionDetails = {
          direction = "forward";
          flow = "controlled";
          keyPoints = ["手臂绕颈", "锁定抓握"];
          animationReference = "rear_naked_choke_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 1.0; y = 0.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 1.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["back_control"];
        nextPositions = [];
        keyPoints = [
          {
            step = 1;
            description = "手臂绕颈，锁定抓握";
            grip = "手臂";
            bodyAngle = "forward";
            leverage = "绞技";
            timing = "controlled";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "knee_on_belly";
        name = "膝盖压腹";
        description = "侧控过渡技术";
        visualReference = "knee_on_belly.gif";
        category = #transition;
        difficulty = #intermediate;
        motionDetails = {
          direction = "lateral";
          flow = "explosive";
          keyPoints = ["膝盖横跨", "施加压力"];
          animationReference = "knee_on_belly_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 1.0; y = 0.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 1.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["side_control"];
        nextPositions = ["mount"];
        keyPoints = [
          {
            step = 1;
            description = "膝盖横跨，施加压力";
            grip = "无";
            bodyAngle = "lateral";
            leverage = "压力";
            timing = "explosive";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "sweep";
        name = "翻转";
        description = "护卫位反转技术";
        visualReference = "sweep.gif";
        category = #transition;
        difficulty = #intermediate;
        motionDetails = {
          direction = "upward";
          flow = "explosive";
          keyPoints = ["髋部移动", "杠杆作用"];
          animationReference = "sweep_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 0.0; y = 1.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 0.0; y = 1.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["closed_guard"];
        nextPositions = ["mount", "side_control"];
        keyPoints = [
          {
            step = 1;
            description = "髋部移动，杠杆作用";
            grip = "双腿";
            bodyAngle = "upward";
            leverage = "反转";
            timing = "explosive";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "open_guard";
        name = "开放护卫";
        description = "双腿开放的护卫位";
        visualReference = "open_guard.png";
        category = #guard;
        difficulty = #beginner;
        motionDetails = {
          direction = "static";
          flow = "controlled";
          keyPoints = ["双腿开放", "双脚主动"];
          animationReference = "open_guard_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          keyframes = [];
        };
        previousPositions = ["guard_pull"];
        nextPositions = ["sweep", "triangle_choke"];
        keyPoints = [
          {
            step = 1;
            description = "双腿开放，双脚主动";
            grip = "双腿";
            bodyAngle = "horizontal";
            leverage = "控制";
            timing = "static";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "scissor_sweep";
        name = "剪刀翻转";
        description = "护卫位剪刀动作翻转";
        visualReference = "scissor_sweep.gif";
        category = #transition;
        difficulty = #beginner;
        motionDetails = {
          direction = "lateral";
          flow = "explosive";
          keyPoints = ["交叉抓握", "剪刀腿动作"];
          animationReference = "scissor_sweep_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 1.0; y = 0.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 1.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["closed_guard"];
        nextPositions = ["mount"];
        keyPoints = [
          {
            step = 1;
            description = "交叉抓握，剪刀腿动作";
            grip = "袖子";
            bodyAngle = "lateral";
            leverage = "翻转";
            timing = "explosive";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "hip_escape";
        name = "髋部逃脱（虾行）";
        description = "创造空间的移动";
        visualReference = "hip_escape.gif";
        category = #transition;
        difficulty = #beginner;
        motionDetails = {
          direction = "lateral";
          flow = "explosive";
          keyPoints = ["髋部外移", "手臂支撑"];
          animationReference = "hip_escape_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 1.0; y = 0.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 1.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["side_control", "mount"];
        nextPositions = ["guard_recovery"];
        keyPoints = [
          {
            step = 1;
            description = "髋部外移，手臂支撑";
            grip = "支撑";
            bodyAngle = "lateral";
            leverage = "创造空间";
            timing = "explosive";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "guard_recovery";
        name = "护卫位恢复";
        description = "过渡回护卫位";
        visualReference = "guard_recovery.gif";
        category = #transition;
        difficulty = #intermediate;
        motionDetails = {
          direction = "upward";
          flow = "controlled";
          keyPoints = ["双腿收回", "髋部主动"];
          animationReference = "guard_recovery_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 0.0; y = 1.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 0.0; y = 1.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["hip_escape"];
        nextPositions = ["closed_guard", "open_guard"];
        keyPoints = [
          {
            step = 1;
            description = "双腿收回，髋部主动";
            grip = "双腿";
            bodyAngle = "upward";
            leverage = "恢复";
            timing = "controlled";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "kimura";
        name = "木村锁";
        description = "肩部关节技";
        visualReference = "kimura.gif";
        category = #submission;
        difficulty = #intermediate;
        motionDetails = {
          direction = "lateral";
          flow = "pressure";
          keyPoints = ["手腕控制", "四字抓握"];
          animationReference = "kimura_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 1.0; y = 0.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 1.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["guard", "side_control"];
        nextPositions = [];
        keyPoints = [
          {
            step = 1;
            description = "手腕控制，四字抓握";
            grip = "手腕";
            bodyAngle = "lateral";
            leverage = "肩部锁";
            timing = "controlled";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "omoplata";
        name = "肩锁";
        description = "利用双腿的肩部关节技";
        visualReference = "omoplata.gif";
        category = #submission;
        difficulty = #advanced;
        motionDetails = {
          direction = "lateral";
          flow = "controlled";
          keyPoints = ["腿绕手臂", "髋部移动"];
          animationReference = "omoplata_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 1.0; y = 0.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 1.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["guard"];
        nextPositions = [];
        keyPoints = [
          {
            step = 1;
            description = "腿绕手臂，髋部移动";
            grip = "双腿";
            bodyAngle = "lateral";
            leverage = "肩部锁";
            timing = "controlled";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "ankle_lock";
        name = "踝关节锁";
        description = "腿部降服技术";
        visualReference = "ankle_lock.gif";
        category = #submission;
        difficulty = #intermediate;
        motionDetails = {
          direction = "downward";
          flow = "controlled";
          keyPoints = ["踝部控制", "锁定抓握"];
          animationReference = "ankle_lock_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 0.0; y = -1.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 0.0; y = -1.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["guard", "open_guard"];
        nextPositions = [];
        keyPoints = [
          {
            step = 1;
            description = "踝部控制，锁定抓握";
            grip = "踝部";
            bodyAngle = "downward";
            leverage = "腿部锁";
            timing = "controlled";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "sprawl";
        name = "防摔";
        description = "防止对手摔倒";
        visualReference = "sprawl.gif";
        category = #standing;
        difficulty = #beginner;
        motionDetails = {
          direction = "downward";
          flow = "explosive";
          keyPoints = ["髋部后移", "双腿伸展"];
          animationReference = "sprawl_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 0.0; y = -1.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 0.0; y = -1.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["standing"];
        nextPositions = ["front_headlock"];
        keyPoints = [
          {
            step = 1;
            description = "髋部后移，双腿伸展";
            grip = "无";
            bodyAngle = "downward";
            leverage = "防御";
            timing = "explosive";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "front_headlock";
        name = "前头部控制";
        description = "防摔后的控制姿势";
        visualReference = "front_headlock.gif";
        category = #transition;
        difficulty = #intermediate;
        motionDetails = {
          direction = "forward";
          flow = "controlled";
          keyPoints = ["头部控制", "手臂绕颈"];
          animationReference = "front_headlock_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 1.0; y = 0.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 1.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["sprawl"];
        nextPositions = ["guillotine_choke"];
        keyPoints = [
          {
            step = 1;
            description = "头部控制，手臂绕颈";
            grip = "头部";
            bodyAngle = "forward";
            leverage = "控制";
            timing = "controlled";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "guillotine_choke";
        name = "断头台绞";
        description = "前头部控制降服技";
        visualReference = "guillotine_choke.gif";
        category = #submission;
        difficulty = #intermediate;
        motionDetails = {
          direction = "downward";
          flow = "explosive";
          keyPoints = ["手臂绕颈", "锁定抓握"];
          animationReference = "guillotine_choke_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 0.0; y = -1.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 0.0; y = -1.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["front_headlock"];
        nextPositions = [];
        keyPoints = [
          {
            step = 1;
            description = "手臂绕颈，锁定抓握";
            grip = "手臂";
            bodyAngle = "downward";
            leverage = "绞技";
            timing = "explosive";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "butterfly_guard";
        name = "蝴蝶护卫";
        description = "带有钩腿的护卫位";
        visualReference = "butterfly_guard.png";
        category = #guard;
        difficulty = #intermediate;
        motionDetails = {
          direction = "static";
          flow = "controlled";
          keyPoints = ["双脚在大腿内侧", "保持直立姿势"];
          animationReference = "butterfly_guard_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          keyframes = [];
        };
        previousPositions = ["open_guard"];
        nextPositions = ["sweep", "arm_drag"];
        keyPoints = [
          {
            step = 1;
            description = "双脚在大腿内侧，保持直立姿势";
            grip = "双腿";
            bodyAngle = "horizontal";
            leverage = "控制";
            timing = "static";
          },
        ];
        derivedTechniques = [];
      },
      {
        id = "arm_drag";
        name = "手臂拉动";
        description = "蝴蝶护卫过渡技术";
        visualReference = "arm_drag.gif";
        category = #transition;
        difficulty = #advanced;
        motionDetails = {
          direction = "lateral";
          flow = "explosive";
          keyPoints = ["抓握手臂", "拉过身体"];
          animationReference = "arm_drag_anim.gif";
          startPosition3D = { x = 0.0; y = 0.0; z = 0.0 };
          endPosition3D = { x = 1.0; y = 0.0; z = 0.0 };
          keyframes = [
            {
              time = 0.0;
              position = { x = 0.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
            {
              time = 1.0;
              position = { x = 1.0; y = 0.0; z = 0.0 };
              rotation = { x = 0.0; y = 0.0; z = 0.0 };
            },
          ];
        };
        previousPositions = ["butterfly_guard"];
        nextPositions = ["back_control"];
        keyPoints = [
          {
            step = 1;
            description = "抓握手臂，拉过身体";
            grip = "手腕";
            bodyAngle = "lateral";
            leverage = "过渡";
            timing = "explosive";
          },
        ];
        derivedTechniques = [];
      },
    ];

    for (technique in preloadedTechniques.vals()) {
      techniques := textMap.put(techniques, technique.id, technique);
    };
  };

  // Query Functions (accessible to all callers)
  public query ({ caller }) func getTechnique(id : Text) : async ?Technique {
    textMap.get(techniques, id);
  };

  public query ({ caller }) func getAllTechniques() : async [Technique] {
    Iter.toArray(textMap.vals(techniques));
  };

  // Learning Path Functions (per-caller data, no role restrictions)
  public query ({ caller }) func getLearningPath() : async [Technique] {
    let userPath = switch (principalMap.get(learningPath, caller)) {
      case (null) { [] };
      case (?path) { path };
    };
    Array.mapFilter<Text, Technique>(
      userPath,
      func(id) {
        textMap.get(techniques, id);
      },
    );
  };

  public shared ({ caller }) func reorderLearningPath(newOrder : [Text]) : async () {
    learningPath := principalMap.put(learningPath, caller, newOrder);
  };

  public shared ({ caller }) func insertTechniqueAtPosition(id : Text, position : Nat) : async Bool {
    let userPath = switch (principalMap.get(learningPath, caller)) {
      case (null) { [] };
      case (?path) { path };
    };
    if (position > userPath.size()) {
      return false;
    };

    let first = Array.subArray<Text>(userPath, 0, position);
    let second = Array.subArray<Text>(userPath, position, userPath.size() - position);
    let newPath = Array.append(Array.append(first, [id]), second);
    learningPath := principalMap.put(learningPath, caller, newPath);
    true;
  };

  // Note Functions (per-caller data, no role restrictions)
  public shared ({ caller }) func saveNote(techniqueId : Text, me : Text, opponent : Text) : async () {
    let userNotes = switch (principalMap.get(notes, caller)) {
      case (null) { textMap.empty<Note>() };
      case (?n) { n };
    };
    let note : Note = {
      me;
      opponent;
    };
    let updatedNotes = textMap.put(userNotes, techniqueId, note);
    notes := principalMap.put(notes, caller, updatedNotes);
  };

  public query ({ caller }) func getNote(techniqueId : Text) : async ?Note {
    switch (principalMap.get(notes, caller)) {
      case (null) { null };
      case (?userNotes) { textMap.get(userNotes, techniqueId) };
    };
  };

  public query ({ caller }) func getAllNotes() : async [(Text, Note)] {
    switch (principalMap.get(notes, caller)) {
      case (null) { [] };
      case (?userNotes) { Iter.toArray(textMap.entries(userNotes)) };
    };
  };
};
