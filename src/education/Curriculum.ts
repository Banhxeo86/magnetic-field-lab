export interface Mission {
  id: number;
  title: string;
  description: string;
  concept: string;
  goal: string;
}

export const curriculumMissions: Mission[] = [
  {
    id: 1,
    title: "자석의 극 찾기",
    description: "자석의 어느 부분에 철 가루가 가장 많이 붙는지 관찰해봅시다.",
    concept: "자석의 양 끝부분을 '극'이라고 하며, 이곳에서 물체를 당기는 힘이 가장 강합니다.",
    goal: "자석의 양 끝에 입자들이 모이는 것을 확인하세요."
  },
  {
    id: 2,
    title: "자석끼리 밀고 당기기",
    description: "두 자석을 가까이 가져가서 어떤 힘이 작용하는지 살펴봅시다.",
    concept: "같은 극(N-N, S-S)끼리는 밀어내고, 다른 극(N-S)끼리는 서로 당깁니다.",
    goal: "자석 사이에 '인력'과 '척력' 라벨이 나타나는 것을 확인하세요."
  },
  {
    id: 3,
    title: "보이지 않는 힘의 길",
    description: "철 가루들이 만드는 모양을 통해 자기장의 모습을 관찰해봅시다.",
    concept: "자석 주변에 자기력이 작용하는 공간을 '자기장'이라고 합니다.",
    goal: "철 가루가 곡선 모양의 사슬을 만드는 것을 관찰하세요."
  },
  {
    id: 4,
    title: "나침반과 자기장",
    description: "자기장 속에서 나침반 바늘이 어디를 가리키는지 확인해봅시다.",
    concept: "나침반 바늘은 자기장의 방향을 따라 정렬됩니다.",
    goal: "나침반을 자석 주변으로 움직여 바늘의 변화를 보세요."
  }
];
