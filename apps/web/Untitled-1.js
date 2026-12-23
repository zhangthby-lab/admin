class TreeNode {
	constructor(val, left = null, right = null) {
		this.val = val;
		this.left = left;
		this.right = right;
	}
}

// 创建二叉树
const root = new TreeNode(1);
root.left = new TreeNode(2);
root.right = new TreeNode(3);
root.left.left = new TreeNode(4);
root.left.right = new TreeNode(5);
root.right.left = new TreeNode(6);
root.right.right = new TreeNode(7);
// 根 左 右
function preorderFn(root) {
	const stack = [root];

	const arr = [];

	while (stack.length) {
		const node = stack.pop();
		if (!node) {
			continue;
		}
		arr.push(node.val);
		console.log(arr);

		stack.push(node.right);
		stack.push(node.left);
	}

	return arr;
}

console.log(preorderFn(root), "前");

// 左 根 右
function inorderFn(root) {
	const stack = [];
	let curr = root;
	const arr = [];

	while (stack.length || curr) {
		while (curr) {
			stack.push(curr);
			curr = curr.left;
		}

		const node = stack.pop();

		arr.push(node.val);

		curr = node.right;
	}

	return arr;
}

console.log(inorderFn(root), "中");

// 左 右 根
function postorderFn(root) {
	const stack = [];

	const arr = [];

	let curr = root;

	let lastNode;

	while (stack.length || curr) {
		if (curr) {
			stack.push(curr);
			curr = curr.left;
		} else {
			const node = stack[stack.length - 1];

			if (node.right && node.right !== lastNode) {
				curr = node.right;
			} else {
				arr.push(node.val);
				lastNode = stack.pop();
			}
		}
	}

	return arr;
}
